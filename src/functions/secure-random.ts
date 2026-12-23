// Kriptografik olarak güvenli rastgele tam sayı: [0, max) aralığında, mod yanlılığı olmadan.
// Tarayıcıda ve Node.js 19+ sürümünde globalThis.crypto, eski Node.js sürümlerinde crypto modülü kullanılır.
// Math.random tahmin edilebilir olduğu için kimlik ve kod üretiminde kullanılmaz.

declare var require:any;

function random_values(array:Uint32Array) {
    var web_crypto = (<any>globalThis).crypto;
    if (web_crypto && typeof web_crypto.getRandomValues == 'function') return web_crypto.getRandomValues(array);

    // Eski Node.js sürümleri (webpack paketinde bu dal kullanılmaz)
    var node_crypto = typeof require == 'function' ? require('crypto') : undefined;
    if (node_crypto?.webcrypto?.getRandomValues) return node_crypto.webcrypto.getRandomValues(array);
    if (node_crypto?.randomFillSync) return node_crypto.randomFillSync(array);

    throw new Error('validare: no secure random source is available.');
}

export function secure_random_int(max:number):number {
    if (!Number.isFinite(max) || max <= 0) return 0;
    max = Math.floor(max);

    var range = 0x100000000;
    var limit = range - (range % max); // Bu sınırın üstündeki değerler atılır, her sonuç eşit olasılıkta kalır
    var buffer = new Uint32Array(1);

    while (true) {
        random_values(buffer);
        if (buffer[0] < limit) return buffer[0] % max;
    }
}
