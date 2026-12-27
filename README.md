# Ghost Market

[English](README.en.md)

Dört kurgusal dijital güvenlik aksesuarını inceleyip kendi setini oluşturabileceğin çevrimdışı mağaza demosu. Fiyatlar USD cinsindedir. Hesap, sipariş, ödeme ve sunucu bağlantısı yoktur.


![Echo ürününün üç katmanı](screenshot.png)

## Çalıştırma

Güncel bir tarayıcıda `index.html` dosyasını aç. Uygulama için kurulum gerekmez.

- **Vitrin** (`#A`) bölümünde ürün seç. Fareyle veya parmağınla sürükleyerek döndür. Klavyede Tab ile çizime geç, ok tuşlarıyla döndür ve Home ile başlangıca dön. Katmanlar düğmesi kapağı, iç parçayı ve tabanı ayırır. Three.js, ürünleri WebGL 2 ile çizer. WebGL 2 kullanılamadığında katmanlı SVG ve CSS 3D görünümü devreye girer.
- **Koleksiyon** (`#B`) bölümünde ürün adına basarak vitrinde incele veya + ile sepete ekle.
- **Set** (`#C`) bölümünde kutudan ya da listeden seçim yap. Seti sepete eklediğinde seçili ürünlerin her birinden bir adet eklenir. Sepette adedi değiştir veya ürünü kaldır. Escape ile sepeti kapat.

Türkçe ve koyu tema varsayılandır. Tarayıcının hareket azaltma ayarı geçişleri kapatır. Sepet, set, tema ve dil aynı sayfa için yerel depolamada tutulur. Depolama engelliyse seçimler yalnızca sayfa açıkken korunur. Yerel dosyalar arasında kayıt aktarımı tarayıcıya bağlıdır.

## Tek dosya ve test

Proje dizininde Node.js 22.4 veya üzeriyle çalıştır. Paket kurulumu yalnızca yeniden derleme için gerekir.

```sh
npm ci
node build.mjs Ghost.html
node test.mjs
node test.mjs Ghost.html
node test.mjs Ghost.html --svg
```

Derleme yeni bir dosya oluşturur ve var olan dosyanın üzerine yazmaz. Test için Edge veya Chrome gerekir. Tarayıcı bulunamazsa `BROWSER_BIN` ortam değişkenine çalıştırılabilir dosyanın yolunu ver.

Testler geçici bir tarayıcı profilinde 1280 × 800 ve 360 × 800 boyutlarında çalışır. Fare, dokunma benzetimi, klavye odağı, katmanlar, set, adetler ve sayfa yenilendikten sonraki toplam kontrol edilir.

Yerel `studio.js` dosyası, `renderer.js` ve Three.js kaynaklarından esbuild ile üretilir. Yalnızca bu dosyayı yenilemek için `node build.mjs --studio` komutunu çalıştır. Three.js MIT lisansı hem bu dosyaya hem tek HTML sürümüne eklenir. `--svg` seçeneği WebGL kapalıyken aynı testleri çalıştırır.

## Lisans

Kod ve belgeler [MIT Lisansı](LICENSE) kapsamındadır. Üçüncü taraf bileşenlerin kendi lisansları geçerlidir.
