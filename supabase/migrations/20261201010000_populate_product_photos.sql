-- ============================================================================
-- FreshMarket / Riper Migration: 20261201010000_populate_product_photos.sql
-- Description: Заполнение img_url для 216 продуктов каталога
--   (Cloudinary xzoeawbu/FreshMarket, формат 600x420 JPEG, пропорция 100:70).
--   Идемпотентно: обновляет только товары с пустым img_url.
-- ============================================================================

BEGIN;

-- #1 [dairy_eggs] Йогурт
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117864/FreshMarket/x7hwijibqi0qggqijxbk.jpg' WHERE id::text = '1302545e-bce6-4684-a1e9-287cd63671f6' AND (img_url IS NULL OR btrim(img_url) = '');
-- #2 [dairy_eggs] Масло сливочное
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117866/FreshMarket/syk4nbycu4dzrjtsf8vh.jpg' WHERE id::text = '5b3f69b8-4578-4660-93d7-e45ee38f8575' AND (img_url IS NULL OR btrim(img_url) = '');
-- #3 [dairy_eggs] Молоко
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117867/FreshMarket/d1wfq6ljtffe8lipkih5.jpg' WHERE id::text = '09c354c2-145a-413e-81f7-45bd402df393' AND (img_url IS NULL OR btrim(img_url) = '');
-- #4 [dairy_eggs] Молоко сгущённое
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117867/FreshMarket/tt5gemsdfmzlzvpxtaml.jpg' WHERE id::text = '359cfb12-29b4-43ec-b05a-95d36f1b80f4' AND (img_url IS NULL OR btrim(img_url) = '');
-- #5 [dairy_eggs] Молоко сухое
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117867/FreshMarket/hv6swcfzysks7amykrja.jpg' WHERE id::text = '3d9e15f8-7f4f-4868-b886-c29756121afe' AND (img_url IS NULL OR btrim(img_url) = '');
-- #6 [dairy_eggs] Мороженое
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117867/FreshMarket/gylmoj2ije6u6psg8vma.jpg' WHERE id::text = '7cb09a90-117b-4124-acf4-7c7c34647059' AND (img_url IS NULL OR btrim(img_url) = '');
-- #7 [dairy_eggs] Сыр
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117867/FreshMarket/zzp8v4bqxl4xarz59qql.jpg' WHERE id::text = 'c1f5672c-610a-4503-8fbf-922f9e09b4f9' AND (img_url IS NULL OR btrim(img_url) = '');
-- #8 [dairy_eggs] Яйца куриные
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117868/FreshMarket/j9jpwwhig5ginubo81lk.jpg' WHERE id::text = '7dfa9ec1-e4cc-4a71-b86e-c9a3fb5e010a' AND (img_url IS NULL OR btrim(img_url) = '');
-- #9 [dairy_eggs] Яйца куриные / утиные
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117870/FreshMarket/scqlupasonz2vvxfzwov.jpg' WHERE id::text = 'f24b4a74-7212-4a39-829e-036803971719' AND (img_url IS NULL OR btrim(img_url) = '');
-- #10 [dairy_eggs] Яйца перепелиные
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117871/FreshMarket/lt28wajambzr6buxtvth.jpg' WHERE id::text = '1cbaafa7-f010-441e-b539-b19b231f61db' AND (img_url IS NULL OR btrim(img_url) = '');
-- #11 [dairy_eggs] Яйца утиные
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117871/FreshMarket/xkudzclzfh4xwpta786x.jpg' WHERE id::text = '1bba2465-6ad1-40bd-be6c-fc30156b00ee' AND (img_url IS NULL OR btrim(img_url) = '');
-- #12 [dairy_eggs] Яйца утиные солёные
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117871/FreshMarket/x3a1cj7mbpkckh1hc6uz.jpg' WHERE id::text = 'bfda38f3-ae56-43e0-8749-2ab7d76fd6ea' AND (img_url IS NULL OR btrim(img_url) = '');
-- #13 [fruits] Авокадо
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117871/FreshMarket/yifsr3mhohphnvz9bmfh.jpg' WHERE id::text = '9d1071d0-b9e9-4323-9590-d320f96e3215' AND (img_url IS NULL OR btrim(img_url) = '');
-- #14 [fruits] Ананас
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117872/FreshMarket/wk0cbcu3valglabzsubm.jpg' WHERE id::text = '290d4614-5df1-4b67-8f06-c4b1a8ad564b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #15 [fruits] Апельсин
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117876/FreshMarket/yia5fiq1rdcdrg7za68e.jpg' WHERE id::text = '5dae2a4e-293f-4385-99a8-1b9bbf93c2e4' AND (img_url IS NULL OR btrim(img_url) = '');
-- #16 [fruits] Арбуз
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117877/FreshMarket/qj3yrbsagtdsxqu33scz.jpg' WHERE id::text = 'ff24b090-8d1c-4f99-a4e1-b0188dfc84ce' AND (img_url IS NULL OR btrim(img_url) = '');
-- #17 [fruits] Банан
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117878/FreshMarket/akvrosjevkkbwakbgywk.jpg' WHERE id::text = '12241c41-249f-4cc6-8db6-5628fb6cfb62' AND (img_url IS NULL OR btrim(img_url) = '');
-- #18 [fruits] Виноград
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117878/FreshMarket/gfcru6a1fwimhkf9iory.jpg' WHERE id::text = '5c281f77-38d7-4eb1-8651-8676b3c6d211' AND (img_url IS NULL OR btrim(img_url) = '');
-- #19 [fruits] Гуава
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117878/FreshMarket/lez78px5ni06htzfwf1s.jpg' WHERE id::text = '047bcf32-9045-4cfb-a9c9-ddcb88738959' AND (img_url IS NULL OR btrim(img_url) = '');
-- #20 [fruits] Джекфрут
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117879/FreshMarket/dw9tnxxroyxdf3cwdvli.jpg' WHERE id::text = '455d30d6-16b0-489c-bae3-7d28b41987d7' AND (img_url IS NULL OR btrim(img_url) = '');
-- #21 [fruits] Драгонфрут / Питахайя
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117880/FreshMarket/m6invbrtdpmreeh8um3j.jpg' WHERE id::text = '6e493656-52a3-4348-b3b4-bf56b850a5cc' AND (img_url IS NULL OR btrim(img_url) = '');
-- #22 [fruits] Дуриан
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117881/FreshMarket/xx513ngniub3on3he0ba.jpg' WHERE id::text = 'e46742c5-14b3-426e-85d0-28791c392093' AND (img_url IS NULL OR btrim(img_url) = '');
-- #23 [fruits] Дыня / Канталупа
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117883/FreshMarket/clrfp7vbemfe6fgixcee.jpg' WHERE id::text = '0eb8ecb7-21e7-4bf0-b72a-7eaa06b6b908' AND (img_url IS NULL OR btrim(img_url) = '');
-- #24 [fruits] Карамбола / Звездный фрукт
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117883/FreshMarket/gnj0jezn8znwni2bvhij.jpg' WHERE id::text = '952624d2-bc57-42a0-87a7-ddbff2ac3e5e' AND (img_url IS NULL OR btrim(img_url) = '');
-- #25 [fruits] Кокос зрелый
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117883/FreshMarket/bzqfmdvugfjsdoioks05.jpg' WHERE id::text = 'e10981b7-d41b-443e-b7ac-24ee4a4bf668' AND (img_url IS NULL OR btrim(img_url) = '');
-- #27 [fruits] Лайм
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117884/FreshMarket/z6yl8hekqmtutoib6adl.jpg' WHERE id::text = '5b71d536-0669-4a83-bf9f-0934e71b232a' AND (img_url IS NULL OR btrim(img_url) = '');
-- #28 [fruits] Лимон желтый
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117887/FreshMarket/ag35uf9usxvha2rupt11.jpg' WHERE id::text = '8538d19a-c6e5-46b3-9448-921deffbde85' AND (img_url IS NULL OR btrim(img_url) = '');
-- #29 [fruits] Личи
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117888/FreshMarket/sqoogegunkcphyxp0cvr.jpg' WHERE id::text = 'e6094358-e198-4451-b66b-3892bcaeef7f' AND (img_url IS NULL OR btrim(img_url) = '');
-- #30 [fruits] Лонган
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117889/FreshMarket/joenkwk6ukxoxhuks9ck.jpg' WHERE id::text = '5f6ce7ec-820a-4768-aa61-5e15edd79157' AND (img_url IS NULL OR btrim(img_url) = '');
-- #33 [fruits] Мангостин
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117889/FreshMarket/lbcgmfe3shs0qqimzsge.jpg' WHERE id::text = '1dc83b57-d949-45e9-9aa5-6ee7f7639a75' AND (img_url IS NULL OR btrim(img_url) = '');
-- #34 [fruits] Маракуйя
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117888/FreshMarket/qsqgmdmkaommosoodvwo.jpg' WHERE id::text = 'd99ec34e-8186-4d4f-ad0b-fa1039aa492e' AND (img_url IS NULL OR btrim(img_url) = '');
-- #35 [fruits] Папайя зеленая
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117889/FreshMarket/yjsbnrftg6lw4xpsufvc.jpg' WHERE id::text = '1b2accee-e2c2-4daf-b5b6-a05bce11aa23' AND (img_url IS NULL OR btrim(img_url) = '');
-- #36 [fruits] Папайя спелая
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117890/FreshMarket/fudvfdhawosrbidv2uhk.jpg' WHERE id::text = '2db0ddca-7197-434d-883b-5c7083dbfa23' AND (img_url IS NULL OR btrim(img_url) = '');
-- #37 [fruits] Помело
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117890/FreshMarket/q3siirljpwhzfegm8uvq.jpg' WHERE id::text = '5bd87c92-e3dd-4d8c-9c27-61b42cb3758b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #38 [fruits] Рамбутан
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117891/FreshMarket/oejmpdzuzfnauuhxgrjk.jpg' WHERE id::text = '23533a98-2112-456c-9ab5-b38ac97ea668' AND (img_url IS NULL OR btrim(img_url) = '');
-- #39 [fruits] Тамаринд спелый / кислый
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117891/FreshMarket/u2xixtom913c9dhxtzu4.jpg' WHERE id::text = '591a0aae-8b72-4fcd-adfa-93b8f68c078c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #40 [fruits] Яблоко
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117891/FreshMarket/ri9yavtpxkjcv2jxw35k.jpg' WHERE id::text = 'd5e46ab2-9451-4745-b9c1-a352deca0612' AND (img_url IS NULL OR btrim(img_url) = '');
-- #41 [fruits] Яблоко сахарное / Аннона (нойна)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117891/FreshMarket/v5fnwiwzrac0oc5pjcrj.jpg' WHERE id::text = '7c988ae1-343d-4ab0-8c9b-d84bf8bdbab3' AND (img_url IS NULL OR btrim(img_url) = '');
-- #42 [grains_noodles] Вермишель рисовая
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117892/FreshMarket/y6s73p0irgyyxyt4zt8z.jpg' WHERE id::text = 'fd6af0d2-7910-47c0-963f-8b373294132b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #43 [grains_noodles] Крахмал кукурузный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117892/FreshMarket/iyanwahmhwkugfwrwugs.jpg' WHERE id::text = '80b4cf22-4794-4688-ad64-fa5f9c9d532c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #44 [grains_noodles] Крахмал тапиоки
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117893/FreshMarket/s0rvf4fj2ekpv35woguy.jpg' WHERE id::text = '658c3b6c-28b5-4226-8655-79821d068d17' AND (img_url IS NULL OR btrim(img_url) = '');
-- #45 [grains_noodles] Лапша жёлтая яичная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117893/FreshMarket/annr9qreuml0kh0jhdzr.jpg' WHERE id::text = '798f218a-4179-4c0a-ac86-8ebf08572654' AND (img_url IS NULL OR btrim(img_url) = '');
-- #46 [grains_noodles] Лапша рисовая
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117894/FreshMarket/coq116qwkuh2trnbi5mz.jpg' WHERE id::text = 'e45cc271-d5e5-4dff-9968-637fce2bc7b4' AND (img_url IS NULL OR btrim(img_url) = '');
-- #47 [grains_noodles] Лапша стеклянная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117894/FreshMarket/a7wtddl2f1pzihtkqzzk.jpg' WHERE id::text = '96803e56-db8d-42d5-b3d9-9868a1fee4ea' AND (img_url IS NULL OR btrim(img_url) = '');
-- #48 [grains_noodles] Мука
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117896/FreshMarket/ezge0oxqo9gqzmcmasfi.jpg' WHERE id::text = '037cef85-a554-49ac-a2b0-0e7690288a8a' AND (img_url IS NULL OR btrim(img_url) = '');
-- #49 [grains_noodles] Мука из клейкого риса
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117895/FreshMarket/yycmzx7kvwfi1schf2lx.jpg' WHERE id::text = '99fa4b9b-3fcf-4cc5-b21d-07a455fce0fa' AND (img_url IS NULL OR btrim(img_url) = '');
-- #50 [grains_noodles] Мука пшеничная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117896/FreshMarket/vg6u3uexijuc0wgasmkz.jpg' WHERE id::text = '8d4d4ef0-395c-4253-b960-437c80d62bb2' AND (img_url IS NULL OR btrim(img_url) = '');
-- #51 [grains_noodles] Мука рисовая
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117896/FreshMarket/wohukt5ihnpq5xw4kone.jpg' WHERE id::text = '24deeba8-091c-4a03-9451-8262a0fa06a0' AND (img_url IS NULL OR btrim(img_url) = '');
-- #52 [grains_noodles] Рис варёный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117897/FreshMarket/c4wjywvncnhoiyaqbguu.jpg' WHERE id::text = '0ac16065-8e59-4861-ab1d-b3654379017c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #53 [grains_noodles] Рис Жасмин
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117897/FreshMarket/y6e4cnsonnbauogyvqnj.jpg' WHERE id::text = '93128f63-8e16-48e8-9bf1-7620ee56d56e' AND (img_url IS NULL OR btrim(img_url) = '');
-- #54 [grains_noodles] Рис клейкий (белый / черный)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117898/FreshMarket/vgra1fns2xhk7o6k5l6k.jpg' WHERE id::text = 'e189b0ad-f198-494d-968d-75a9ff44862c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #55 [grains_noodles] Рис красный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117898/FreshMarket/wjlcc1uuzuwi0mzqsefg.jpg' WHERE id::text = '707d838f-bcdf-4892-bd02-53519af9d712' AND (img_url IS NULL OR btrim(img_url) = '');
-- #56 [grains_noodles] Рис сырой
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117899/FreshMarket/eosdrnifowyt03sqwc2s.jpg' WHERE id::text = 'db225d23-db29-4a39-a90b-af1d66211712' AND (img_url IS NULL OR btrim(img_url) = '');
-- #57 [grains_noodles] Тапиока (жемчужины) / Саго
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117899/FreshMarket/p9pfpig42kjj6bhobm3j.jpg' WHERE id::text = 'bcc47c9d-6b7f-4936-b955-43bf92a67150' AND (img_url IS NULL OR btrim(img_url) = '');
-- #58 [grains_noodles] Хлеб / Багет
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117900/FreshMarket/fi3gt3gx4gr2johzggxl.jpg' WHERE id::text = 'ff0f9593-8341-43bc-8166-47401050a2e8' AND (img_url IS NULL OR btrim(img_url) = '');
-- #59 [herbs] Базилик священный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117900/FreshMarket/trt7d9jttggr9xlfgq7g.jpg' WHERE id::text = 'a6b5a2a5-8185-47e8-97a4-4c246efdf3f9' AND (img_url IS NULL OR btrim(img_url) = '');
-- #60 [herbs] Базилик сладкий тайский
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117901/FreshMarket/afgqyhd2fhwvtzcoesbl.jpg' WHERE id::text = 'a1cc4b80-d655-4433-b92a-30ec0da1bd8c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #61 [herbs] Кинза / Кориандр
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117901/FreshMarket/secxp1mpfaqhqfwqqeop.jpg' WHERE id::text = '74ffe6e4-0f47-4381-9dd7-9e2f69d9f1dc' AND (img_url IS NULL OR btrim(img_url) = '');
-- #62 [herbs] Лист банановый
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117903/FreshMarket/yah69q50cnqyayh35fjg.jpg' WHERE id::text = '1c354260-65a9-4f0b-b395-a603a2ee46df' AND (img_url IS NULL OR btrim(img_url) = '');
-- #63 [herbs] Листья каффир-лайма / Листья макрут
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117902/FreshMarket/tg09qwvniwewdj8kreqh.jpg' WHERE id::text = '04a59a0b-8f8f-4f5f-976e-4a5bc6678200' AND (img_url IS NULL OR btrim(img_url) = '');
-- #64 [herbs] Листья маниоки
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117906/FreshMarket/pgtyr7qhbxdvqhrseo9w.jpg' WHERE id::text = 'e2af8e03-9116-46ff-99a2-d5cb89c2b6e2' AND (img_url IS NULL OR btrim(img_url) = '');
-- #65 [herbs] Лук зеленый
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117905/FreshMarket/fsjuqvi6uwg7dhswjhlk.jpg' WHERE id::text = '6d13c148-05a2-4e8e-9f2f-38348a79429f' AND (img_url IS NULL OR btrim(img_url) = '');
-- #66 [herbs] Мята свежая
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117906/FreshMarket/gi7xgkeltdp6hhk1dn3y.jpg' WHERE id::text = '2e9dc1dc-f551-48ee-99b3-6c19216c437b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #67 [herbs] Салат листовой / Салатная зелень
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117907/FreshMarket/pzzqbkggnnclvfe5dpol.jpg' WHERE id::text = 'd1eeea6a-89e8-4500-8c40-67f77ec103d5' AND (img_url IS NULL OR btrim(img_url) = '');
-- #68 [herbs] Укроп
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117908/FreshMarket/a7crqlrd6gtkknpregur.jpg' WHERE id::text = '508f8bec-d572-49bf-97b3-192e2893310b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #69 [herbs] Шпинат водяной / Морнинг глори
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117908/FreshMarket/bdl0teuyxgtloo9ukjeg.jpg' WHERE id::text = '2c361c6d-bcf2-4377-b66e-cb45cd014c36' AND (img_url IS NULL OR btrim(img_url) = '');
-- #72 [homemade] Кимчи домашний / Капуста квашеная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117909/FreshMarket/d3v1ygf7wqtwphpft6gi.jpg' WHERE id::text = '51968405-77d9-43af-a374-848de6c24415' AND (img_url IS NULL OR btrim(img_url) = '');
-- #73 [homemade] Комбуча домашняя / Чайный квас
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117909/FreshMarket/nogau4uywkud0lfdh6mt.jpg' WHERE id::text = '718a5bb3-6d59-4f0a-ae48-71f27d09036a' AND (img_url IS NULL OR btrim(img_url) = '');
-- #74 [homemade] Соус чили острый домашний
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117909/FreshMarket/o55081guwpjoowdmnryl.jpg' WHERE id::text = '7561edeb-419f-40c6-987a-58b7471f07c9' AND (img_url IS NULL OR btrim(img_url) = '');
-- #75 [homemade] Творог домашний / Сыр свежий
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117910/FreshMarket/g0mohbdviv0uglhapfni.jpg' WHERE id::text = '9e5d153e-240d-4d74-a324-dc5dd5b49af9' AND (img_url IS NULL OR btrim(img_url) = '');
-- #76 [legumes_nuts] Арахис
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117911/FreshMarket/v5rw0iatwkxjimdnfp2i.jpg' WHERE id::text = '09886fb3-1900-4e99-b454-dcac267dcec4' AND (img_url IS NULL OR btrim(img_url) = '');
-- #77 [legumes_nuts] Арахис варёный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117910/FreshMarket/tksojqt3ovcgihr48zxl.jpg' WHERE id::text = '389f5c54-8421-4b25-aaf1-dcc469bc1a90' AND (img_url IS NULL OR btrim(img_url) = '');
-- #78 [legumes_nuts] Арахис жареный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117911/FreshMarket/dw8dyakobgjhtkr4x4sk.jpg' WHERE id::text = 'e1c48730-f099-4db3-87ad-f282733bd45a' AND (img_url IS NULL OR btrim(img_url) = '');
-- #79 [legumes_nuts] Кешью
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117911/FreshMarket/iqm5vghfbnbz4jzddoae.jpg' WHERE id::text = 'c8112ec1-f4f3-434b-a4ad-6d889c54d1c3' AND (img_url IS NULL OR btrim(img_url) = '');
-- #80 [legumes_nuts] Кунжут
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117911/FreshMarket/nyl2fcvvehmdv6vfzvrj.jpg' WHERE id::text = 'f5918714-347e-472e-aa5f-ad6d09a1a6b6' AND (img_url IS NULL OR btrim(img_url) = '');
-- #81 [legumes_nuts] Кунжут белый
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117912/FreshMarket/z2t2qyjlbfs67ft77hl7.jpg' WHERE id::text = 'dc780c47-137a-4572-acbc-36c75b6064ff' AND (img_url IS NULL OR btrim(img_url) = '');
-- #82 [legumes_nuts] Кунжут чёрный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117913/FreshMarket/suhwnpaosivbypdpjwom.jpg' WHERE id::text = '885a66df-ffcc-452f-b763-18197286bd79' AND (img_url IS NULL OR btrim(img_url) = '');
-- #83 [legumes_nuts] Ростки сои / Маша
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117913/FreshMarket/li9isnwrrvf29rxjh4e0.jpg' WHERE id::text = '64b5f6ac-d016-4634-9caf-1583fb4630e6' AND (img_url IS NULL OR btrim(img_url) = '');
-- #84 [legumes_nuts] Семена лотоса
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117913/FreshMarket/wtn148kwwegyckbtaowr.jpg' WHERE id::text = '93efeeef-b350-4aa5-9272-4ea6de46e449' AND (img_url IS NULL OR btrim(img_url) = '');
-- #85 [legumes_nuts] Соя
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117914/FreshMarket/g03nsyr25v2zfo9gy0px.jpg' WHERE id::text = '1bcf4df2-2693-4336-b79b-a972b9a4aa6d' AND (img_url IS NULL OR btrim(img_url) = '');
-- #86 [legumes_nuts] Тофу свежий
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117914/FreshMarket/ars6hhnrlef29ognfm2b.jpg' WHERE id::text = '8afc45cb-89d2-40af-89da-ed375c2fe4bb' AND (img_url IS NULL OR btrim(img_url) = '');
-- #87 [legumes_nuts] Фасоль красная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117916/FreshMarket/mj4arasv115xsl2iui19.jpg' WHERE id::text = '91e4560b-dd2b-47cd-8ec5-ffc5d7bee96d' AND (img_url IS NULL OR btrim(img_url) = '');
-- #88 [legumes_nuts] Фасоль маш (зелёная)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117915/FreshMarket/i3rqewkcncscwmdknbh2.jpg' WHERE id::text = '8621452a-72df-4b3b-8f3b-333decd9899b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #89 [legumes_nuts] Фасоль спаржевая / Длинная фасоль
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117915/FreshMarket/mu3isk2ajlssnu5dkqf6.jpg' WHERE id::text = '3999d086-2ff7-4ccd-94d4-85f686f34eb9' AND (img_url IS NULL OR btrim(img_url) = '');
-- #90 [legumes_nuts] Фасоль чёрная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117916/FreshMarket/fk2pbgnaijrtekr8zvdv.jpg' WHERE id::text = '720255ed-c57b-4340-8ee5-73d0670cfb00' AND (img_url IS NULL OR btrim(img_url) = '');
-- #91 [meat] Говядина
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117916/FreshMarket/hwfdwuuitgar0b19dx63.jpg' WHERE id::text = '40d00f97-8742-4ef1-a5b4-836b1e0f9d0b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #92 [meat] Говядина (бедро / окорок)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117916/FreshMarket/sutkpuefvm4rpi3gi6wi.jpg' WHERE id::text = 'b5501fcf-e73e-4a9f-9d3c-990cb002377f' AND (img_url IS NULL OR btrim(img_url) = '');
-- #93 [meat] Говядина (вяленая)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117917/FreshMarket/g8zg60tczwvwiwg5lun5.jpg' WHERE id::text = '5f23245a-11ce-4e0f-ae8e-c19f7b8b4c0a' AND (img_url IS NULL OR btrim(img_url) = '');
-- #94 [meat] Говядина (грудинка)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117917/FreshMarket/f44utjlkmoxonuokt3ft.jpg' WHERE id::text = '553cb611-612e-44c8-9d06-ac6830f99885' AND (img_url IS NULL OR btrim(img_url) = '');
-- #95 [meat] Говядина (жир)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117918/FreshMarket/lh2cjxeoftjz2jacpq13.jpg' WHERE id::text = 'aa75da4d-d47f-47ef-b604-09523a6ca5b5' AND (img_url IS NULL OR btrim(img_url) = '');
-- #96 [meat] Говядина (кости)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117919/FreshMarket/lo24fkiuwdrnabryydwk.jpg' WHERE id::text = '0f61d5f6-6484-49e7-bca3-cf3640a27c2e' AND (img_url IS NULL OR btrim(img_url) = '');
-- #97 [meat] Говядина (ноги)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117919/FreshMarket/s76xpkwgsyntynyl5poc.jpg' WHERE id::text = '4fa73c7d-e128-4cd0-8c13-ed8141891c0c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #98 [meat] Говядина (печень / субпродукты)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117918/FreshMarket/ewzducfiyy5i1mvyrmmg.jpg' WHERE id::text = '41847208-b44f-42eb-a088-a0c530358188' AND (img_url IS NULL OR btrim(img_url) = '');
-- #99 [meat] Говядина (рёбра)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117919/FreshMarket/gjhw2tzu7mf6olaz7iej.jpg' WHERE id::text = 'e58823da-e62b-4467-b0b3-4140faf95233' AND (img_url IS NULL OR btrim(img_url) = '');
-- #100 [meat] Говядина (рубец / желудок)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117920/FreshMarket/x7d12y1rij0tzyefwv0o.jpg' WHERE id::text = '0927747f-629c-4958-b23f-3ecfd2a6d00b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #101 [meat] Говядина (сердце)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117921/FreshMarket/rpwmaferizwjmbuhtbwn.jpg' WHERE id::text = '2bc65cf1-48aa-4de3-9c75-1ee63520a07c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #102 [meat] Говядина (спинная часть)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117920/FreshMarket/jjkhvtyx1eqn8x4hluqg.jpg' WHERE id::text = '540e6e12-0d90-4b53-b067-54f7009a3cc2' AND (img_url IS NULL OR btrim(img_url) = '');
-- #103 [meat] Говядина (сухожилия)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117922/FreshMarket/xnnuh8kbfax52bj1usji.jpg' WHERE id::text = 'c5b7e18a-7ed0-4a4d-8253-6b5ecbbc72e2' AND (img_url IS NULL OR btrim(img_url) = '');
-- #104 [meat] Говядина (фарш)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117921/FreshMarket/tiy1nkdg1vl6sfi2cnjt.jpg' WHERE id::text = 'bf6dfb43-5206-4454-9c8c-43515d350b42' AND (img_url IS NULL OR btrim(img_url) = '');
-- #105 [meat] Говядина (хвост)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117922/FreshMarket/bvdi7lt2rmh5clr8fgsf.jpg' WHERE id::text = 'ce0304cd-6a45-4278-863b-881bf4eabed2' AND (img_url IS NULL OR btrim(img_url) = '');
-- #106 [meat] Говядина (язык)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117922/FreshMarket/o5xfdzh0pmtalaxzmdru.jpg' WHERE id::text = '1772d649-1239-405d-a1ec-c5cdddea7ed9' AND (img_url IS NULL OR btrim(img_url) = '');
-- #107 [meat] Козлятина
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117923/FreshMarket/klskegdqsruhvmrlqisk.jpg' WHERE id::text = '65fd6f9e-db8b-42c6-b55d-3ef97a17d187' AND (img_url IS NULL OR btrim(img_url) = '');
-- #108 [meat] Курица
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117923/FreshMarket/bchxnhkj0ree2mvitxr8.jpg' WHERE id::text = '47048ebb-dfbc-40da-b67a-1c175b6b9627' AND (img_url IS NULL OR btrim(img_url) = '');
-- #109 [meat] Курица (бедра / ножки)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117923/FreshMarket/tculwyrpmle4kaodn208.jpg' WHERE id::text = '6b8a8f44-e08f-4b64-8274-492681888bb3' AND (img_url IS NULL OR btrim(img_url) = '');
-- #110 [meat] Курица (крылышки)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117924/FreshMarket/zilayij3ljaps3tfezdd.jpg' WHERE id::text = 'f43b25ca-f9ae-4338-92b3-21206abfee5d' AND (img_url IS NULL OR btrim(img_url) = '');
-- #111 [meat] Курица (лапки)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117924/FreshMarket/x6cwo6yp7iin9p4zqwus.jpg' WHERE id::text = '82aabc62-a91a-4cd8-abe9-9ae714ad2634' AND (img_url IS NULL OR btrim(img_url) = '');
-- #112 [meat] Курица (филе / грудка)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117925/FreshMarket/hy0923hrnj2ns6fpb2tf.jpg' WHERE id::text = 'a7ff7a4f-7835-4178-9164-a7b46ce39ecf' AND (img_url IS NULL OR btrim(img_url) = '');
-- #113 [meat] Свинина
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117925/FreshMarket/cus1mdbcokod4s86rohz.jpg' WHERE id::text = '87bcf1a8-1b84-4d37-9c04-6e2ea1d762e2' AND (img_url IS NULL OR btrim(img_url) = '');
-- #114 [meat] Свинина (вяленая)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117925/FreshMarket/jzfnnvytbo8vy27otcjx.jpg' WHERE id::text = '83ba6849-c691-41d3-93a5-5da3c7a85652' AND (img_url IS NULL OR btrim(img_url) = '');
-- #115 [meat] Свинина (голова)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117926/FreshMarket/ottox3dviq7s8sdxmmfi.jpg' WHERE id::text = '9fdbd8b5-bb87-4ee6-b0ea-1fd94225d448' AND (img_url IS NULL OR btrim(img_url) = '');
-- #116 [meat] Свинина (грудинка / бекон)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117926/FreshMarket/y7urqdv7edjcwgehzp2m.jpg' WHERE id::text = '93644b5d-756c-46c8-b11c-f473e28cbe21' AND (img_url IS NULL OR btrim(img_url) = '');
-- #117 [meat] Свинина (желудок)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117927/FreshMarket/zntdlrjawchd4nzhqdsu.jpg' WHERE id::text = 'e1fd8c2d-8b0a-49c7-a123-15e06f6b6acb' AND (img_url IS NULL OR btrim(img_url) = '');
-- #118 [meat] Свинина (жир / сало)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117927/FreshMarket/ju3uaz8ge3cvjgxckqae.jpg' WHERE id::text = '80e4d162-0c31-4bdd-8d62-961b5751bc4e' AND (img_url IS NULL OR btrim(img_url) = '');
-- #119 [meat] Свинина (кишки)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117928/FreshMarket/ocw9musdfo0vmmeggvhi.jpg' WHERE id::text = 'acbcb63c-e635-4162-b1b6-c753a1d83274' AND (img_url IS NULL OR btrim(img_url) = '');
-- #120 [meat] Свинина (кожа)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117927/FreshMarket/fgpnk5cb8sdyk6jwmbjf.jpg' WHERE id::text = '922d8148-8045-4a1b-bf31-71fbb05ca7cc' AND (img_url IS NULL OR btrim(img_url) = '');
-- #121 [meat] Свинина (корейка)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117928/FreshMarket/pr8h8wf5frdpvufklbnx.jpg' WHERE id::text = '53b1406b-96f9-4dcd-88fc-b61407835e9a' AND (img_url IS NULL OR btrim(img_url) = '');
-- #122 [meat] Свинина (кости)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117929/FreshMarket/a0l7jtyx3sbugvavvvzw.jpg' WHERE id::text = 'cf3c5088-4ae8-4170-a383-90a24f1ffc8d' AND (img_url IS NULL OR btrim(img_url) = '');
-- #123 [meat] Свинина (кровь)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117930/FreshMarket/zzmslhdwcu0qv1gqoqyi.jpg' WHERE id::text = '639a3243-a418-40c3-9ec7-12b3bc4d8837' AND (img_url IS NULL OR btrim(img_url) = '');
-- #124 [meat] Свинина (лёгкие)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117930/FreshMarket/tnaqmgqooo3plqi9hzzd.jpg' WHERE id::text = 'fdb2bb50-58cd-4a48-beb6-8a114d4647b5' AND (img_url IS NULL OR btrim(img_url) = '');
-- #125 [meat] Свинина (лопатка)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117930/FreshMarket/uqwlse2s51nx39cullts.jpg' WHERE id::text = '5f25c990-21ba-49d6-a66c-1172772313c3' AND (img_url IS NULL OR btrim(img_url) = '');
-- #126 [meat] Свинина (ножки)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117930/FreshMarket/rmga7wh1jbwy6ds4ed6l.jpg' WHERE id::text = '44ad8780-6e21-4d84-b91e-91af3b369f3d' AND (img_url IS NULL OR btrim(img_url) = '');
-- #127 [meat] Свинина (окорок)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117931/FreshMarket/xnzliamywxtmrhgmziiv.jpg' WHERE id::text = '65bf0c68-5179-4a7b-8815-a9e5c2611e63' AND (img_url IS NULL OR btrim(img_url) = '');
-- #128 [meat] Свинина (печень / субпродукты)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117932/FreshMarket/ti6ep5qy6bra2nuexcnr.jpg' WHERE id::text = '10e9caea-0161-42d7-8959-8444bcce0902' AND (img_url IS NULL OR btrim(img_url) = '');
-- #129 [meat] Свинина (почки)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117933/FreshMarket/evgmyp7tbakwuvfljq7t.jpg' WHERE id::text = '7ded3a6e-b5a6-4d0a-b951-cb524ac3a6a3' AND (img_url IS NULL OR btrim(img_url) = '');
-- #130 [meat] Свинина (ребра)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117933/FreshMarket/v50tkaz8ry8lnpadzjcv.jpg' WHERE id::text = 'c306233c-b4e9-446c-8bf5-435ffa697eee' AND (img_url IS NULL OR btrim(img_url) = '');
-- #131 [meat] Свинина (сердце)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117933/FreshMarket/ykimbgxiuevzonsf72it.jpg' WHERE id::text = 'cfc8336d-4d0c-4d2c-bdf5-5d57f5b67bff' AND (img_url IS NULL OR btrim(img_url) = '');
-- #132 [meat] Свинина (уши)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117934/FreshMarket/qind3jjbgdwiuwbah9m7.jpg' WHERE id::text = 'bac0de0e-705f-49bc-ac8d-1ff13f785216' AND (img_url IS NULL OR btrim(img_url) = '');
-- #133 [meat] Свинина (фарш)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117934/FreshMarket/g11zmkaxwamvgpggilw0.jpg' WHERE id::text = '535dd262-876e-4b1f-bd35-dab58a8abd70' AND (img_url IS NULL OR btrim(img_url) = '');
-- #134 [meat] Свинина (хвост)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117935/FreshMarket/xwnbpxucfa2v5p9gwduw.jpg' WHERE id::text = '0c874a05-78a5-4aa0-928f-61a5a224839b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #135 [meat] Свинина (шея)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117936/FreshMarket/bhvkbmdypdf76tzhh0zn.jpg' WHERE id::text = '6cc2aa65-6dc0-42be-8de4-397c49c150d6' AND (img_url IS NULL OR btrim(img_url) = '');
-- #136 [meat] Свинина (язык)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117936/FreshMarket/xmphewhrodcwqi2idbcn.jpg' WHERE id::text = '86bda3a1-23c5-486f-924b-11d898256883' AND (img_url IS NULL OR btrim(img_url) = '');
-- #137 [meat] Утка
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117935/FreshMarket/nhl0qe7evzd7cfei7ntp.jpg' WHERE id::text = '81ba9e03-4c1e-46e1-8f38-c77bb93ea30c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #138 [mushrooms] Грибы древесные (ухо)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117936/FreshMarket/t5k8ak7uhscmkrmajjtd.jpg' WHERE id::text = 'd8249e76-1431-4545-b1e8-1032c6b38036' AND (img_url IS NULL OR btrim(img_url) = '');
-- #139 [mushrooms] Грибы соломенные / Вешенки
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117937/FreshMarket/vb3tmynmgpv70eqsdukg.jpg' WHERE id::text = '94649cd3-0bf1-425e-a7e6-d5e9ebadade2' AND (img_url IS NULL OR btrim(img_url) = '');
-- #140 [roots_tubers] Батат / Картофель сладкий
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117937/FreshMarket/biz4jugw7ic86ys0w64l.jpg' WHERE id::text = 'd77efe5a-cd7f-4cee-be05-be93fab91cfc' AND (img_url IS NULL OR btrim(img_url) = '');
-- #141 [roots_tubers] Джикама / Ямсовая фасоль
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117938/FreshMarket/lbihki1yfvbtwvplottb.jpg' WHERE id::text = 'a5c43380-3dd5-4fdd-8b1f-06c959a0575b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #142 [roots_tubers] Корень лотоса
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117938/FreshMarket/xycsqdzakwgbiiyaw8ic.jpg' WHERE id::text = '354fdbcd-213b-48f4-bd01-533725c4c48a' AND (img_url IS NULL OR btrim(img_url) = '');
-- #143 [roots_tubers] Маниок / Корень тапиоки (кассава)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117938/FreshMarket/umi2zntt0js67vppyzlo.jpg' WHERE id::text = '3b9f6d28-99a5-4fe3-be46-2af397e66a0d' AND (img_url IS NULL OR btrim(img_url) = '');
-- #144 [roots_tubers] Морковь
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117939/FreshMarket/x7fbza4czpred5eq3xza.jpg' WHERE id::text = 'eb85a6cc-d183-497e-9d05-0a395c0b7ad1' AND (img_url IS NULL OR btrim(img_url) = '');
-- #145 [roots_tubers] Свекла
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117939/FreshMarket/ajls9dmosrh9cclhxb6x.jpg' WHERE id::text = '52de4685-7b73-4602-8845-47bf66ef75d2' AND (img_url IS NULL OR btrim(img_url) = '');
-- #147 [roots_tubers] Ямс фиолетовый / Убе
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117940/FreshMarket/xgyjlik2nymhaulz9ujv.jpg' WHERE id::text = '0c295bf1-2f59-449b-84de-38bc87e51e3c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #148 [sauces] Кокосовая вода
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117940/FreshMarket/u9q2tshlcfjyz40efeqh.jpg' WHERE id::text = '1dffdac8-1c28-4e17-ab41-794e428b027a' AND (img_url IS NULL OR btrim(img_url) = '');
-- #149 [sauces] Кокосовое молоко
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117941/FreshMarket/vbukremrd8cty4nimr1b.jpg' WHERE id::text = '648210f1-330b-426c-b052-dec37bc57526' AND (img_url IS NULL OR btrim(img_url) = '');
-- #150 [sauces] Кофе
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117941/FreshMarket/dju0ocrqjw3gjecrkqbf.jpg' WHERE id::text = '43a45ea1-322d-4344-ad6c-248bb4df197c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #151 [sauces] Лёд
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117941/FreshMarket/qsi7tz1pqva8heuysbou.jpg' WHERE id::text = 'd1cda4d2-6cd9-47e5-b39e-7bed3adecb02' AND (img_url IS NULL OR btrim(img_url) = '');
-- #152 [sauces] Масло растительное
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117941/FreshMarket/jryjdy5b0mctyho3ebi9.jpg' WHERE id::text = '3a0350b5-72c9-4666-b145-1444c3c8d7f5' AND (img_url IS NULL OR btrim(img_url) = '');
-- #153 [sauces] Паста карри Амок / Крёнг
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117942/FreshMarket/mhey9cbtmel15jvoqg8w.jpg' WHERE id::text = '34f63eaf-c79b-4bb2-a56b-67c5ebbcc719' AND (img_url IS NULL OR btrim(img_url) = '');
-- #154 [sauces] Паста креветочная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117942/FreshMarket/n65remsfib5sgglhjaj2.jpg' WHERE id::text = '4555d5d6-73d8-4f9c-8867-51392b9c1636' AND (img_url IS NULL OR btrim(img_url) = '');
-- #155 [sauces] Прахок (ферментированная рыбная паста)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117943/FreshMarket/mjl2s1nzfbpzwuwcpr7l.jpg' WHERE id::text = '538e96c5-12bb-4e22-876c-f9a08e089982' AND (img_url IS NULL OR btrim(img_url) = '');
-- #156 [sauces] Сахар белый
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117944/FreshMarket/gc9vmpbjvhu6kgm59ovw.jpg' WHERE id::text = '054a2aa1-c071-4277-aee4-20ab273fe611' AND (img_url IS NULL OR btrim(img_url) = '');
-- #157 [sauces] Сахар пальмовый
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117944/FreshMarket/v7re22qdbqjavognumpr.jpg' WHERE id::text = '68a469de-5bf0-49e4-8fbc-09404c9d05e5' AND (img_url IS NULL OR btrim(img_url) = '');
-- #158 [sauces] Соль морская натуральная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117945/FreshMarket/am8kccrokvnfrnairz95.jpg' WHERE id::text = '58c30234-a964-4d46-9c43-17c5c127f180' AND (img_url IS NULL OR btrim(img_url) = '');
-- #159 [sauces] Соль поваренная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117945/FreshMarket/chd44wocmlbaghx1bbzl.jpg' WHERE id::text = '6e1571cd-ab41-4f9c-b9c6-98d90a2beff3' AND (img_url IS NULL OR btrim(img_url) = '');
-- #160 [sauces] Соус острый чили
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117945/FreshMarket/dc0aeljalni6neby3mft.jpg' WHERE id::text = 'd497a091-d0b3-4616-bb61-b0eb80bc842c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #161 [sauces] Соус рыбный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117946/FreshMarket/foljfbjuptf10mxemnmh.jpg' WHERE id::text = 'eb678d70-817c-4284-af8f-4afbd0e06cdf' AND (img_url IS NULL OR btrim(img_url) = '');
-- #162 [sauces] Соус устричный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117946/FreshMarket/l15ersye8y7ry9lsb9k5.jpg' WHERE id::text = '30c5e496-ec9b-4afd-92ea-3343bff9416a' AND (img_url IS NULL OR btrim(img_url) = '');
-- #163 [sauces] Тамаринд паста / мякоть
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117946/FreshMarket/zikx08f7bo4wkupdxgss.jpg' WHERE id::text = '444a8643-7ae4-4dd2-8ce7-9d7ca821ad32' AND (img_url IS NULL OR btrim(img_url) = '');
-- #164 [sauces] Уксус
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117947/FreshMarket/ths3xs2cfgxfbrxf3p8d.jpg' WHERE id::text = 'fdf951b1-4d0b-4c1b-9c5c-6c6ada7cd3ae' AND (img_url IS NULL OR btrim(img_url) = '');
-- #165 [sauces] Чай
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117947/FreshMarket/fzm8zxiytz2cyuuicvbo.jpg' WHERE id::text = '191f5cb6-244d-4c8c-9a79-c8837f2d7646' AND (img_url IS NULL OR btrim(img_url) = '');
-- #166 [seafood] Кальмар свежий
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117948/FreshMarket/cdqrrv6cwwjoialaogwz.jpg' WHERE id::text = '1b7780ad-97c7-4b43-8782-47dc598cae62' AND (img_url IS NULL OR btrim(img_url) = '');
-- #167 [seafood] Краб (мясо консервированное)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117948/FreshMarket/itxmvxglwxcxpgvltws1.jpg' WHERE id::text = '12f80ef5-6c44-4411-9604-b253945546c1' AND (img_url IS NULL OR btrim(img_url) = '');
-- #168 [seafood] Краб (мясо)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117949/FreshMarket/rpk1i6wr2edw5jwkmjaf.jpg' WHERE id::text = '4cc32b09-dc95-4331-9fe3-9351ea9e5b48' AND (img_url IS NULL OR btrim(img_url) = '');
-- #169 [seafood] Краб голубой плавунец
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117949/FreshMarket/uswl1petat8j0hemuivu.jpg' WHERE id::text = '87592ed4-679f-46f7-b2e4-2fc81f32b391' AND (img_url IS NULL OR btrim(img_url) = '');
-- #170 [seafood] Краб голубой плавунец, самец
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117949/FreshMarket/kk53dzfzsa3axyo8uktl.jpg' WHERE id::text = '3215ca3f-c85a-45a1-ad87-2ab04d35fc6d' AND (img_url IS NULL OR btrim(img_url) = '');
-- #171 [seafood] Краб голубой плавунец, самка
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117949/FreshMarket/zchoj4f1puyzzhpnwobr.jpg' WHERE id::text = '1ee6da49-88bf-45a2-9b0d-de1ec20291ac' AND (img_url IS NULL OR btrim(img_url) = '');
-- #172 [seafood] Краб мангровый (илистый)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117950/FreshMarket/bmimmapwciw6ud4m6nxz.jpg' WHERE id::text = '2bf8d95f-985e-4051-be27-9a014fad79ee' AND (img_url IS NULL OR btrim(img_url) = '');
-- #173 [seafood] Краб морской
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117950/FreshMarket/s6uqyldjcji2yfgmc1yl.jpg' WHERE id::text = '41ea4898-7a78-4315-94ad-b2549fc7ed9c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #175 [seafood] Креветка гигантская речная / Лангуст
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117951/FreshMarket/bwdkkb3uzvsdaeuqrikm.jpg' WHERE id::text = '17ced323-7a31-4fce-873b-84513c72b5b6' AND (img_url IS NULL OR btrim(img_url) = '');
-- #176 [seafood] Креветка речная восточная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117950/FreshMarket/th5uhyhftoanwaetr9la.jpg' WHERE id::text = '8c5417ad-2e57-419d-b171-16c0f9ff96e6' AND (img_url IS NULL OR btrim(img_url) = '');
-- #177 [seafood] Креветки крупные
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117951/FreshMarket/m9lza4n7oqlbn999xq4b.jpg' WHERE id::text = '73deee11-f725-42ad-88b8-24f57b687457' AND (img_url IS NULL OR btrim(img_url) = '');
-- #178 [seafood] Креветки мелкие
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117952/FreshMarket/k8n52txuszurgkix3rle.jpg' WHERE id::text = '83866bb5-1f06-44ee-9384-ae0887207c0d' AND (img_url IS NULL OR btrim(img_url) = '');
-- #180 [seafood] Креветки свежие / Лангустины
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117953/FreshMarket/sdirqq0ry8vue7dnzgkq.jpg' WHERE id::text = 'b58b5bf6-a2d8-4d77-8801-94f5783d5a9f' AND (img_url IS NULL OR btrim(img_url) = '');
-- #181 [seafood] Креветки сушёные
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117953/FreshMarket/cnt4sfaqhnduen7ngsjq.jpg' WHERE id::text = '3f3e16e9-6eb5-4a8b-a92a-24bc5ad4dafc' AND (img_url IS NULL OR btrim(img_url) = '');
-- #182 [seafood] Креветки сушёные мелкие
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117954/FreshMarket/e6ad7goydwcogovbmywy.jpg' WHERE id::text = '65f26826-114e-4ae5-8156-6a007ba99cd6' AND (img_url IS NULL OR btrim(img_url) = '');
-- #183 [seafood] Креветки тигровые
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117955/FreshMarket/esg38cew23mjpwia6hnc.jpg' WHERE id::text = '49ff9615-63d5-4e6e-ae0a-41dbba9cbecc' AND (img_url IS NULL OR btrim(img_url) = '');
-- #184 [seafood] Мидии / Моллюски
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117955/FreshMarket/bnaqpa8pjwfwmxipm7yd.jpg' WHERE id::text = '85411264-b75b-4aee-8b28-a8e6f7276d60' AND (img_url IS NULL OR btrim(img_url) = '');
-- #185 [seafood] Осьминог
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117956/FreshMarket/m3q6gynueq2degxgcrjl.jpg' WHERE id::text = 'e807d63e-fb4d-414d-9313-ba72bff7b59d' AND (img_url IS NULL OR btrim(img_url) = '');
-- #186 [seafood] Рыба консервированная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117956/FreshMarket/vx78lquf4xzixed7y9iy.jpg' WHERE id::text = '6add038b-23e5-40ff-9d37-7eb414572860' AND (img_url IS NULL OR btrim(img_url) = '');
-- #187 [seafood] Рыба свежая
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117956/FreshMarket/njrj1iwnxqjv6vtonhwo.jpg' WHERE id::text = '812ade4f-e0e5-41b3-9b38-fc836837513f' AND (img_url IS NULL OR btrim(img_url) = '');
-- #188 [seafood] Рыба сушеная / вяленая
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117957/FreshMarket/amhz6211tqufyjkn0jlp.jpg' WHERE id::text = '6ef5a094-52d0-4dd2-80be-5d03aef5915f' AND (img_url IS NULL OR btrim(img_url) = '');
-- #189 [seafood] Угорь
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117957/FreshMarket/j2nk2ovosai6nhejvrq1.jpg' WHERE id::text = '430273ca-aa90-4b2f-849a-88726ee217e3' AND (img_url IS NULL OR btrim(img_url) = '');
-- #190 [spices_roots] Галангал / Синий имбирь
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117957/FreshMarket/zcup38hw9tjio2orzk4h.jpg' WHERE id::text = '8031f65d-6b94-415f-9987-9dffba5d421d' AND (img_url IS NULL OR btrim(img_url) = '');
-- #191 [spices_roots] Кардамон в стручках
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117958/FreshMarket/t4zpr5qdvqqjcpr1h6aa.jpg' WHERE id::text = 'f3047f76-c1e4-42e5-bc8c-686120653da6' AND (img_url IS NULL OR btrim(img_url) = '');
-- #192 [spices_roots] Куркума свежая
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117959/FreshMarket/caprsjb1zdqhdnvqgst2.jpg' WHERE id::text = '1cc08d8a-0fd2-4dac-89ba-5dc882e10d1e' AND (img_url IS NULL OR btrim(img_url) = '');
-- #193 [spices_roots] Лук-шалот
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117959/FreshMarket/namdvogi8weczc62wzy3.jpg' WHERE id::text = '6d55b369-314a-4dcf-9c55-a3542bd8f03b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #194 [spices_roots] Перец белый
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117960/FreshMarket/fkzdg9paefmahau1vgv7.jpg' WHERE id::text = 'fb72cde6-d0bf-49db-9a22-3d114feac6e5' AND (img_url IS NULL OR btrim(img_url) = '');
-- #195 [spices_roots] Перец зеленый свежий (гроздья)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117960/FreshMarket/nkinjsjas50ej2ilznyp.jpg' WHERE id::text = 'fa64c946-ce63-4f3d-9d40-6ecd310ed20e' AND (img_url IS NULL OR btrim(img_url) = '');
-- #196 [spices_roots] Перец красный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117960/FreshMarket/ew5rbhvj4ltfweyjrtjf.jpg' WHERE id::text = '2ee549d7-5281-4b87-bed5-6a5efee2c4cb' AND (img_url IS NULL OR btrim(img_url) = '');
-- #197 [spices_roots] Перец черный горошком
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117960/FreshMarket/ewjx1o0s4swzbtslp0g0.jpg' WHERE id::text = 'f109759d-aae8-4e18-a9a5-74cb0a9d4083' AND (img_url IS NULL OR btrim(img_url) = '');
-- #198 [spices_roots] Перец чили свежий
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117961/FreshMarket/arxpalw5a6sign2df8dq.jpg' WHERE id::text = '3e291982-a0c3-4f1c-be73-ec5242858f47' AND (img_url IS NULL OR btrim(img_url) = '');
-- #199 [spices_roots] Чеснок
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117961/FreshMarket/ajgwht6p2n9b2vkezirq.jpg' WHERE id::text = '13f811a1-6fd1-4d03-bc1e-ccb8719cb48c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #200 [street_exotic] Балют (утиное яйцо с зародышем)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117962/FreshMarket/ndhmisut8tv0zqso2vjv.jpg' WHERE id::text = 'a65be6a5-1e0f-4128-8779-143b8ba169bc' AND (img_url IS NULL OR btrim(img_url) = '');
-- #201 [street_exotic] Кузнечики
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117963/FreshMarket/uxhih0usjgngvp8daeoj.jpg' WHERE id::text = '32aa9ef9-c23e-4deb-be17-73df9e573110' AND (img_url IS NULL OR btrim(img_url) = '');
-- #202 [street_exotic] Лягушка
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117962/FreshMarket/zx74qg2ejer5pultheck.jpg' WHERE id::text = 'b20d900e-243d-4ce9-86bf-10a40a8869f7' AND (img_url IS NULL OR btrim(img_url) = '');
-- #203 [street_exotic] Мясо змеи
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117962/FreshMarket/zy1dy9bffh36di0v9gjg.jpg' WHERE id::text = '48dddb21-d004-4552-9d07-88b64c68ca7d' AND (img_url IS NULL OR btrim(img_url) = '');
-- #204 [street_exotic] Сверчки жареные
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117963/FreshMarket/rmyi0jmy3lirvusefmkj.jpg' WHERE id::text = 'cb93c732-2983-4a47-9fe9-4b91b60b85d5' AND (img_url IS NULL OR btrim(img_url) = '');
-- #205 [street_exotic] Тарантул жареный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117963/FreshMarket/d58dsxw70hqbq7wnnbyg.jpg' WHERE id::text = '29f9eb92-b32f-4d37-a691-aeced4d1087f' AND (img_url IS NULL OR btrim(img_url) = '');
-- #206 [street_exotic] Улитки
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117964/FreshMarket/rlrnp41afwutr5dlstgs.jpg' WHERE id::text = '6a414d1e-b030-4d05-967d-c1afe1c19304' AND (img_url IS NULL OR btrim(img_url) = '');
-- #207 [street_exotic] Яйца красных муравьёв
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117965/FreshMarket/tictsmqljinpfwwtdtdp.jpg' WHERE id::text = 'e0bec0b1-68e2-43c0-afb0-163f686e5fee' AND (img_url IS NULL OR btrim(img_url) = '');
-- #208 [vegetables] Баклажан обычный / Баклажан
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117965/FreshMarket/gm76jhisbrmsac3idkkn.jpg' WHERE id::text = '8c978e10-e7ab-4068-92b1-23c3975c8adb' AND (img_url IS NULL OR btrim(img_url) = '');
-- #209 [vegetables] Брокколи
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117965/FreshMarket/pjtyyy97fpinl4njqpg4.jpg' WHERE id::text = '0ac21a2c-c4b0-446a-83a9-26e60a0f90e5' AND (img_url IS NULL OR btrim(img_url) = '');
-- #210 [vegetables] Горчица кислая (квашеная)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117966/FreshMarket/kpwtesl2zkgtdrir2gbd.jpg' WHERE id::text = 'd726dced-8a07-4cb2-9d14-fa771d823ded' AND (img_url IS NULL OR btrim(img_url) = '');
-- #211 [vegetables] Кабачок / Цукини
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117966/FreshMarket/fquryykzyckb7p1ybwv4.jpg' WHERE id::text = 'a52cbaab-3c54-4c25-9028-26825f8f73f2' AND (img_url IS NULL OR btrim(img_url) = '');
-- #212 [vegetables] Капуста белокочанная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117966/FreshMarket/ehwfuzgd5nc8lidrposh.jpg' WHERE id::text = '724b2fed-578f-4215-9d36-4cf131ad7d6b' AND (img_url IS NULL OR btrim(img_url) = '');
-- #213 [vegetables] Капуста китайская / Бок-чой
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117967/FreshMarket/slhfytsy9jlploaydhbl.jpg' WHERE id::text = '4cad6893-4d6e-4aaa-baab-63d76c1246e7' AND (img_url IS NULL OR btrim(img_url) = '');
-- #214 [vegetables] Капуста цветная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117967/FreshMarket/l6rz1v9f0abjbrg69b88.jpg' WHERE id::text = 'c005668f-edb0-4fb9-8fbb-8bf6c04dd6cf' AND (img_url IS NULL OR btrim(img_url) = '');
-- #215 [vegetables] Кукуруза
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117967/FreshMarket/edjulliyoxzgbvlzittw.jpg' WHERE id::text = 'd0246854-3f12-4aa3-8e87-29696f488567' AND (img_url IS NULL OR btrim(img_url) = '');
-- #216 [vegetables] Лук красный
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117968/FreshMarket/xrplvpweqeim4jeozoti.jpg' WHERE id::text = '8b723484-aeb1-4824-8be3-23c64f5feedf' AND (img_url IS NULL OR btrim(img_url) = '');
-- #217 [vegetables] Лук репчатый
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117968/FreshMarket/yp1bjzslfhlpvbxunrse.jpg' WHERE id::text = 'ae6b9672-0019-43d5-a2a4-d30cc1da3995' AND (img_url IS NULL OR btrim(img_url) = '');
-- #218 [vegetables] Огурец горький / Момордика
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117969/FreshMarket/fbddz8yphrunt6qub40r.jpg' WHERE id::text = '36a0c6d0-c83d-429d-a99c-7c36ab15dc76' AND (img_url IS NULL OR btrim(img_url) = '');
-- #219 [vegetables] Побеги бамбука
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117969/FreshMarket/e5xzuko9xtifyu6ei9xb.jpg' WHERE id::text = '8ba69154-3a1a-4ccb-ab0a-ef10c594076f' AND (img_url IS NULL OR btrim(img_url) = '');
-- #220 [vegetables] Помидор / Томат
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117969/FreshMarket/nqjksjqaygejwn6mcqfw.jpg' WHERE id::text = 'd6a68eda-01aa-47a9-be9f-0ad0650244e2' AND (img_url IS NULL OR btrim(img_url) = '');
-- #221 [vegetables] Стебли лотоса
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117970/FreshMarket/upvcnwjyghzvfxlgtmmr.jpg' WHERE id::text = '2dd807d6-d77c-4025-b03d-2c5f4505a3e8' AND (img_url IS NULL OR btrim(img_url) = '');
-- #222 [vegetables] Тыква
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117970/FreshMarket/wjvn39cpcrvmegpo1kip.jpg' WHERE id::text = '447fe408-221a-41d4-be6c-68dcaa33d8b6' AND (img_url IS NULL OR btrim(img_url) = '');
-- #223 [vegetables] Тыква бутылочная
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117970/FreshMarket/asemwuwfsgikeupbzhfk.jpg' WHERE id::text = 'e6c16bd4-23ac-4cd6-ae29-967bde50907c' AND (img_url IS NULL OR btrim(img_url) = '');
-- #224 [vegetables] Цветок банана (соцветие)
UPDATE public.products SET img_url = 'https://res.cloudinary.com/xzoeawbu/image/upload/v1796117971/FreshMarket/msigehrsd0v2fy5pbexf.jpg' WHERE id::text = '7103f346-7929-4ff3-860c-76cd95c6be3b' AND (img_url IS NULL OR btrim(img_url) = '');

COMMIT;
