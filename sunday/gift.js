'use strict';
/* Имя подруги и промокод хранятся зашифрованными, ключ приходит в ссылке после #.
   Без ключа показываются заглушки. Файл делает make-gift.mjs */
const GIFT_BOX = {"iv":"8B7J6BhZSNBd3lWt","data":"pvtu3N9VwElG4MZBJhab88AyFODCyKcA49HQpev4rIjlHFJo8bFZvKM33Hg9gWBa20ZQKneZF92hGtlxf_ZaAlBE535AXFraOZkPSTuwkbsrLS0_5dp5zS4Y5oXAj0JIFq2xJ_jW1i4lt96i7Opb9Qr6y9C3_rWkcoA"};
const GIFT_DEMO = {broken:1, friend:'', code:'', note:'Кажется, ссылка скопировалась не целиком. Напиши Арлесс, она пришлет ее еще раз.'};
async function openGift(){
  const key = location.hash.slice(1);
  if(!GIFT_BOX || !key) return GIFT_DEMO;
  try{
    const b = s => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0));
    const k = await crypto.subtle.importKey('raw', b(key), 'AES-GCM', false, ['decrypt']);
    const d = await crypto.subtle.decrypt({name:'AES-GCM', iv:b(GIFT_BOX.iv)}, k, b(GIFT_BOX.data));
    return JSON.parse(new TextDecoder().decode(d));
  }catch(e){ return {broken:1, friend:'', code:'', note:'Кажется, ссылка скопировалась не целиком. Напиши Арлесс, она пришлет ее еще раз.'}; }
}
