/* Explicações locais, sem dependências ou acesso à rede. */
(function(){
  'use strict';
  const dialog=document.getElementById('help-dialog');
  const title=document.getElementById('help-title');
  const description=document.getElementById('help-text');
  const close=document.getElementById('help-close');
  let trigger=null;
  for(const button of document.querySelectorAll('[data-help-text]')){
    button.addEventListener('click',()=>{
      trigger=button;
      title.textContent=button.dataset.helpTitle;
      description.textContent=button.dataset.helpText;
      if(!dialog.open)dialog.showModal();
      close.focus();
    });
  }
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{if(trigger&&trigger.isConnected)trigger.focus();trigger=null;});
  dialog.addEventListener('click',event=>{if(event.target===dialog){const b=dialog.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom) dialog.close();}});
})();
