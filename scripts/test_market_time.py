#!/usr/bin/env python3
"""
Multi-timezone boundary tests for FreshMarketMarketTime & Shop order prefix / delivery date logic.
Tests Asia/Phnom_Penh schedule around 00:00, 05:00, 07:00, and 23:00 across multiple OS TZ values.
"""

import os
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
JSC_PATH = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"

TIMEZONES = [
    "Asia/Phnom_Penh",
    "UTC",
    "Europe/Moscow",
    "America/New_York",
    "Pacific/Auckland",
]

JS_TEST_DRIVER = r"""
globalThis.window = {
  location: { pathname: '/shop/', search: '', origin: 'http://127.0.0.1:3030', href: 'http://127.0.0.1:3030/shop/' },
  history: { length: 1 },
  addEventListener: function() {},
  dispatchEvent: function() {},
  matchMedia: function() { return { matches: false }; },
  FreshMarketBrand: { current: { orderPrefix: 'RP' } }
};
globalThis.document = {
  readyState: 'complete',
  title: 'Riper',
  documentElement: { getAttribute: function() { return 'ru'; }, setAttribute: function() {} },
  querySelectorAll: function() { return []; },
  querySelector: function() { return null; },
  getElementById: function() { return null; },
  addEventListener: function() {}
};
globalThis.localStorage = { getItem: function() { return null; }, setItem: function() {}, removeItem: function() {} };
globalThis.navigator = { language: 'ru-RU', languages: ['ru-RU'], userAgent: 'Test' };

load('js/shared/utils.js');
var MT = window.FreshMarketMarketTime;
if (!MT) throw new Error('FreshMarketMarketTime missing');

// Verify Shop's generateOrderNumber logic cleanly matches MT
function checkCase(name, isoInstant, cutoffTimeStr, expected, reopenTimeStr) {
  var nowMs = Date.parse(isoInstant);
  var res = MT.computeSchedule({ nowMs: nowMs, cutoffTimeStr: cutoffTimeStr, reopenTimeStr: reopenTimeStr || '05:00' });
  if (res.marketDate !== expected.marketDate) {
    throw new Error(name + ': marketDate=' + res.marketDate + ' expected=' + expected.marketDate);
  }
  if (res.yymmdd !== expected.yymmdd) {
    throw new Error(name + ': yymmdd=' + res.yymmdd + ' expected=' + expected.yymmdd);
  }
  if (res.isNightCutoff !== expected.isNightCutoff) {
    throw new Error(name + ': isNightCutoff=' + res.isNightCutoff + ' expected=' + expected.isNightCutoff);
  }
  if (res.nextDeliveryDate !== expected.nextDeliveryDate) {
    throw new Error(name + ': nextDeliveryDate=' + res.nextDeliveryDate + ' expected=' + expected.nextDeliveryDate);
  }
  var label = MT.formatDeliveryDateLabel(res.nextDeliveryDate, 'en-US');
  var expectedDay = String(parseInt(expected.nextDeliveryDate.slice(8, 10), 10));
  if (label.indexOf(expectedDay) === -1) {
    throw new Error(name + ': formatted label "' + label + '" missing day ' + expectedDay);
  }
}

// Boundary cases in Asia/Phnom_Penh (+07:00)
var cases = [
  ['Dec 15 22:59 (+07:00)', '2026-12-15T22:59:00+07:00', '23:00', { marketDate: '2026-12-15', yymmdd: '261215', isNightCutoff: false, nextDeliveryDate: '2026-12-16' }],
  ['Dec 15 23:00 (+07:00)', '2026-12-15T23:00:00+07:00', '23:00', { marketDate: '2026-12-15', yymmdd: '261215', isNightCutoff: true,  nextDeliveryDate: '2026-12-17' }],
  ['Dec 16 00:00 (+07:00)', '2026-12-16T00:00:00+07:00', '23:00', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: true,  nextDeliveryDate: '2026-12-17' }],
  ['Dec 16 00:30 (+07:00)', '2026-12-16T00:30:00+07:00', '23:00', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: true,  nextDeliveryDate: '2026-12-17' }],
  ['Dec 16 04:59 (+07:00)', '2026-12-16T04:59:00+07:00', '23:00', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: true,  nextDeliveryDate: '2026-12-17' }],
  ['Dec 16 05:00 (+07:00)', '2026-12-16T05:00:00+07:00', '23:00', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: false, nextDeliveryDate: '2026-12-17' }],
  ['Dec 16 06:59 (+07:00)', '2026-12-16T06:59:00+07:00', '23:00', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: false, nextDeliveryDate: '2026-12-17' }],
  ['Dec 16 07:00 (+07:00)', '2026-12-16T07:00:00+07:00', '23:00', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: false, nextDeliveryDate: '2026-12-17' }],
  ['Dec 16 22:59 (+07:00)', '2026-12-16T22:59:00+07:00', '23:00', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: false, nextDeliveryDate: '2026-12-17' }],
  ['Dec 16 23:00 (+07:00)', '2026-12-16T23:00:00+07:00', '23:00', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: true,  nextDeliveryDate: '2026-12-18' }],
  ['Year-end Dec 31 23:00', '2026-12-31T23:00:00+07:00', '23:00', { marketDate: '2026-12-31', yymmdd: '261231', isNightCutoff: true,  nextDeliveryDate: '2027-01-02' }],
  ['New-year Jan 01 00:30', '2027-01-01T00:30:00+07:00', '23:00', { marketDate: '2027-01-01', yymmdd: '270101', isNightCutoff: true,  nextDeliveryDate: '2027-01-02' }],
  ['Custom cutoff 21:29',   '2026-12-16T21:29:00+07:00', '21:30', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: false, nextDeliveryDate: '2026-12-17' }],
  ['Custom cutoff 21:30',   '2026-12-16T21:30:00+07:00', '21:30', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: true,  nextDeliveryDate: '2026-12-18' }],
  ['Custom reopen 05:59',   '2026-12-16T05:59:00+07:00', '22:00', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: true,  nextDeliveryDate: '2026-12-17' }, '06:00'],
  ['Custom reopen 06:00',   '2026-12-16T06:00:00+07:00', '22:00', { marketDate: '2026-12-16', yymmdd: '261216', isNightCutoff: false, nextDeliveryDate: '2026-12-17' }, '06:00']
];

for (var i = 0; i < cases.length; i++) {
  checkCase(cases[i][0], cases[i][1], cases[i][2], cases[i][3], cases[i][4]);
}

// Verify clockOffsetMs synchronization overrides skewed device clock
var realInstant = Date.parse('2026-12-16T00:30:00+07:00');
var skewedDeviceMs = Date.parse('2026-12-15T12:00:00Z');
var clockOffset = realInstant - skewedDeviceMs;
var offsetRes = MT.computeSchedule({ nowMs: skewedDeviceMs, clockOffsetMs: clockOffset, cutoffTimeStr: '23:00', reopenTimeStr: '05:00' });
if (offsetRes.marketDate !== '2026-12-16' || offsetRes.nextDeliveryDate !== '2026-12-17') {
  throw new Error('Clock offset sync failed: ' + JSON.stringify(offsetRes));
}

// Verify server-compatible distance calculation & dynamic DELIVERY_ZONES fee usage
if (typeof calculateServerCompatibleDistanceKm !== 'function') {
  throw new Error('calculateServerCompatibleDistanceKm missing');
}
if (typeof getDeliveryZoneByDistance !== 'function' || typeof DELIVERY_ZONES !== 'object') {
  throw new Error('DELIVERY_ZONES / getDeliveryZoneByDistance missing');
}
var zeroDist = calculateServerCompatibleDistanceKm(10.6120, 104.1780, 10.6120, 104.1780);
if (zeroDist !== 0) {
  throw new Error('Expected zero distance at market coords, got ' + zeroDist);
}
var nearbyDist = calculateServerCompatibleDistanceKm(10.6210, 104.1870, 10.6120, 104.1780);
if (!(nearbyDist > 1.5 && nearbyDist < 2.1)) {
  throw new Error('Unexpected nearby server-compatible distance: ' + nearbyDist);
}
var prevZone2Fee = DELIVERY_ZONES.zone_2.fee;
try {
  DELIVERY_ZONES.zone_2.fee = 2.75;
  var z2 = getDeliveryZoneByDistance(3.0);
  if (!z2 || z2.zoneId !== 'zone_2' || z2.fee !== 2.75) {
    throw new Error('getDeliveryZoneByDistance ignored dynamic DELIVERY_ZONES fee: ' + JSON.stringify(z2));
  }
} finally {
  DELIVERY_ZONES.zone_2.fee = prevZone2Fee;
}

print('OK: ' + cases.length + ' boundary cases + clock offset + delivery quote helpers test');
"""


def main():
    if not Path(JSC_PATH).is_file():
        print(f"ERROR: JavaScriptCore binary not found at {JSC_PATH}", file=sys.stderr)
        return 1

    for tz in TIMEZONES:
        env = os.environ.copy()
        env["TZ"] = tz
        proc = subprocess.run(
            [JSC_PATH, "-e", JS_TEST_DRIVER],
            cwd=str(REPO_ROOT),
            env=env,
            capture_output=True,
            text=True,
        )
        if proc.returncode != 0:
            print(f"FAIL [TZ={tz}]:\n{proc.stdout}\n{proc.stderr}", file=sys.stderr)
            return 1
        print(f"PASS [TZ={tz}]: {proc.stdout.strip()}")

    print(f"ALL MARKET TIME TESTS PASSED across {len(TIMEZONES)} timezones!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
