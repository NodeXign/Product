const endpoint=document.getElementById('endpoint');
if(endpoint)endpoint.textContent=location.origin+'/mcp';
for(const button of document.querySelectorAll('[data-copy]'))button.addEventListener('click',async()=>{
  const text=document.getElementById(button.dataset.copy).textContent;
  const status=document.getElementById('status');
  try{await navigator.clipboard.writeText(text);status.textContent='已复制，可粘贴到 ChatGPT';}
  catch{status.textContent='请长按或选中上方文字复制';}
  status.style.display='block';setTimeout(()=>{status.style.display='none';},3500);
});
