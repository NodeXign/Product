const endpoint=document.getElementById('endpoint');
if(endpoint)endpoint.textContent=location.origin+'/mcp';
for(const button of document.querySelectorAll('[data-copy]'))button.addEventListener('click',async()=>{
  const text=document.getElementById(button.dataset.copy).textContent;
  const status=document.getElementById('status');
  try{await navigator.clipboard.writeText(text);status.textContent='已复制，可粘贴到 ChatGPT';}
  catch{status.textContent='请长按或选中上方文字复制';}
  status.style.display='block';setTimeout(()=>{status.style.display='none';},3500);
});

for(const button of document.querySelectorAll('[data-expand]'))button.addEventListener('click',()=>{
  const video=document.getElementById(button.dataset.expand);
  const marker=document.createComment('video position');video.before(marker);
  const modal=document.createElement('dialog');modal.className='video-modal';modal.setAttribute('aria-label','放大观看安装教程');
  const close=document.createElement('button');close.className='button secondary';close.textContent='关闭放大 · Esc';
  close.addEventListener('click',()=>modal.close());
  modal.append(close,video);document.body.append(modal);
  modal.addEventListener('close',()=>{marker.replaceWith(video);modal.remove();button.focus();},{once:true});
  modal.showModal();
});
