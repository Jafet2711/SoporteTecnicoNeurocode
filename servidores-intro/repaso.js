function iniciarRepaso(qs){
const $ = s => document.querySelector(s);
let ok = 0;
function quiz(){
  ok = 0; $('#score').textContent = `Aciertos: 0 de ${qs.length}`;
  $('#quiz').innerHTML = qs.map((x,i)=>`<div class="q" id="q${i}"><h3>${i+1}. ${x.q}</h3><div class="opts">${x.o.map((o,j)=>`<button class="opt" id="q${i}o${j}" data-q="${i}" data-j="${j}">${o}</button>`).join('')}</div><div class="why"></div></div>`).join('');
}
$('#quiz').addEventListener('click',e=>{
  const b = e.target.closest('.opt'); if(!b) return;
  const x = qs[b.dataset.q], box = b.closest('.q');
  box.querySelectorAll('.opt').forEach((o,j)=>{o.disabled=true; if(j===x.a) o.classList.add('ok')});
  if(+b.dataset.j===x.a) ok++; else b.classList.add('bad');
  box.querySelector('.why').textContent = (+b.dataset.j===x.a?'¡Correcto! ':'Casi. ') + x.w;
  $('#score').textContent = `Aciertos: ${ok} de ${qs.length}`;
});
$('#reset').addEventListener('click',quiz);
quiz();
}
