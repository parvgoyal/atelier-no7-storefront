'use strict';

// Product-specific inventory; zero is sold out. Cart quantities reduce availability.
const CATALOG = {
  sand: { name: 'Sand', image: 'assets/trench-sand.webp', number: '01', stock: { XS: 2, S: 4, M: 5, L: 0, XL: 2 } },
  charcoal: { name: 'Charcoal', image: 'assets/trench-charcoal.webp', number: '02', stock: { XS: 0, S: 3, M: 0, L: 4, XL: 2 } },
  olive: { name: 'Olive', image: 'assets/trench-olive.webp', number: '03', stock: { XS: 1, S: 0, M: 3, L: 2, XL: 0 } }
};
const UNIT_PRICE = 7490;
const SIZES = ['XS','S','M','L','XL'];
const state = { colour: 'sand', size: null, cart: {} };
const $ = id => document.getElementById(id);
const formatPrice = value => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
const variantKey = (colour, size) => colour + ':' + size;
const countCart = () => Object.values(state.cart).reduce((sum, line) => sum + line.quantity, 0);
function remaining(colour, size) {
  return Math.max(0, CATALOG[colour].stock[size] - (state.cart[variantKey(colour,size)]?.quantity || 0));
}
function selectColour(colour) {
  if (!Object.hasOwn(CATALOG,colour)) return;
  state.colour = colour;
  // Keep the size choice when switching colour, even if its new SKU is sold out.
  $('cart-feedback').textContent = '';
  renderProduct();
}
function selectSize(size) {
  if (!SIZES.includes(size)) return;
  state.size = size;
  $('cart-feedback').textContent = '';
  renderSizes();
}
function renderSizes() {
  const wrap = $('sizes');
  if (!wrap.children.length) {
    SIZES.forEach(size => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'size';
      button.dataset.size = size;
      const value = document.createElement('span');value.textContent = size;
      const note = document.createElement('small');
      button.append(value,note);
      button.addEventListener('click',() => selectSize(size));
      wrap.append(button);
    });
  }
  Array.from(wrap.children).forEach(button => {
    const size = button.dataset.size, available = remaining(state.colour,size)>0;
    button.classList.toggle('unavailable',!available);
    button.setAttribute('aria-pressed',String(state.size===size));
    button.setAttribute('aria-label',size + (available?', in stock':', out of stock'));
    button.lastElementChild.textContent = available?'In stock':'Sold out';
  });
  const available = state.size ? remaining(state.colour,state.size) : null;
  $('size-label').textContent = state.size ? '— '+state.size : '— Select a size';
  const status = $('stock-status');
  status.className = 'stock' + (available===null?'':available>0?' available':' sold-out');
  status.textContent = available===null?'Choose a size to check availability.':available===0?'Out of stock in this colour and size.':available===1?'Only 1 left in this colour and size.':available+' available in this colour and size.';
  $('add-to-cart').disabled = available===null || available===0;
  $('add-to-cart').firstChild.nodeValue = available===0?'Out of stock ':available===null?'Select a size ':'Add to cart ';
}
function renderProduct() {
  const variant = CATALOG[state.colour];
  const image = $('product-image');
  image.src = variant.image;
  image.alt = 'Model wearing the Everyday Trench in '+variant.name;
  $('colour-label').textContent = '— '+variant.name;
  $('photo-caption').textContent = variant.name.toUpperCase()+' / '+variant.number;
  document.querySelectorAll('input[name="colour"]').forEach(input => input.checked = input.value===state.colour);
  document.querySelectorAll('.thumbnail').forEach(button => {
    const selected = button.dataset.colour===state.colour;
    button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
  });
  renderSizes();
}
function renderCart() {
  const count = countCart();
  $('cart-count').textContent = count;
  $('bag-button').setAttribute('aria-label','Open shopping bag, '+count+(count===1?' item':' items'));
  const items = $('bag-items');items.replaceChildren();
  if (!count) {
    const empty = document.createElement('p');empty.className='empty';empty.textContent='Your shopping bag is empty.';items.append(empty);
  } else {
    Object.entries(state.cart).forEach(([key,line]) => {
      const row = document.createElement('div');row.className='bag-line';
      const img = document.createElement('img');img.src=CATALOG[line.colour].image;img.alt='';
      const details=document.createElement('div');
      const title=document.createElement('strong');title.textContent='The Everyday Trench';
      const variant=document.createElement('p');variant.textContent=CATALOG[line.colour].name+' / '+line.size+' × '+line.quantity;
      const price=document.createElement('p');price.textContent=formatPrice(UNIT_PRICE*line.quantity);
      details.append(title,variant,price);
      const remove = document.createElement('button');remove.type='button';remove.textContent='Remove';
      remove.setAttribute('aria-label','Remove one '+CATALOG[line.colour].name+' size '+line.size);
      remove.addEventListener('click',() => {
        if (--state.cart[key].quantity===0) delete state.cart[key];
        renderCart();renderSizes();$('cart-feedback').textContent='Item removed from bag.';
        $('close-bag').focus();
      });
      row.append(img,details,remove);items.append(row);
    });
  }
  $('bag-total').textContent=formatPrice(count*UNIT_PRICE);
}
function addToCart(event) {
  event.preventDefault();
  const { colour, size } = state;
  if (!size || remaining(colour,size)<=0) return;
  const key=variantKey(colour,size);
  if (state.cart[key]) state.cart[key].quantity++;
  else state.cart[key]={colour,size,quantity:1};
  renderCart();renderSizes();
  $('cart-feedback').textContent=CATALOG[colour].name+' / '+size+' added to bag.';
}
function initCarousel() {
  const track=$('recommendation-track'), prev=$('previous'), next=$('next');
  const controls=prev.parentElement;
  const updateButtons=() => {
    const max=track.scrollWidth-track.clientWidth;
    controls.hidden=max<=2;prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft>=max-2;
  };
  const advance=direction=>{
    const card=track.querySelector('.card');
    const gap=parseFloat(getComputedStyle(track).columnGap)||0;
    track.scrollBy({left:direction*(card.getBoundingClientRect().width+gap),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };
  prev.addEventListener('click',()=>advance(-1));
  next.addEventListener('click',()=>advance(1));
  track.addEventListener('scroll',updateButtons,{passive:true});
  track.addEventListener('keydown',event=>{
    if(event.target!==track)return;
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();advance(event.key==='ArrowRight'?1:-1);}
  });
  window.addEventListener('resize',updateButtons);
  updateButtons();
}
document.querySelectorAll('input[name="colour"]').forEach(input=>input.addEventListener('change',()=>selectColour(input.value)));
document.querySelectorAll('.thumbnail').forEach(button=>button.addEventListener('click',()=>selectColour(button.dataset.colour)));
$('product-form').addEventListener('submit',addToCart);
$('bag-button').addEventListener('click',()=>$('bag-dialog').showModal());
$('close-bag').addEventListener('click',()=>$('bag-dialog').close());
$('continue-shopping').addEventListener('click',()=>$('bag-dialog').close());
$('bag-dialog').addEventListener('click',event=>{if(event.target===$('bag-dialog')){const rect=$('bag-dialog').getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)$('bag-dialog').close();}});
renderProduct();
renderCart();
initCarousel();
