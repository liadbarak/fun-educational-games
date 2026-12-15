(() => {
  const $=id=>document.getElementById(id);
  const emit=event=>{try{track(event,{utility_name:'random-letter-generator'});}catch{}};
  $('letter-form').addEventListener('submit',event=>{
    event.preventDefault();
    $('error').textContent='';
    try{
      $('result').textContent=LetterGenerator.generate(Number($('quantity').value),$('kind').value,$('casing').value,$('unique').checked).join(' ');
      emit('utility_use');
    }catch(e){$('result').textContent='?';$('error').textContent=e.message;}
  });
  $('letter-form').addEventListener('input',()=>{$('result').textContent='?';$('error').textContent='';});
  emit('utility_view');
})();
