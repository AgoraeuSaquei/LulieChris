/* Executa somente na página de prévia gerada; nunca no jogo oficial. */
(()=>{'use strict';
 const parentWindow=window.parent;
 const origin=location.protocol==='file:'||location.origin==='null'?'*':location.origin;
 if(parentWindow===window){document.body.textContent='Abra a prévia pelo editor.';return;}
 let started=false;
 window.addEventListener('message',e=>{
  if(e.source!==parentWindow||(origin!=='*'&&e.origin!==origin)||e.data?.type!=='luli-project'||started)return;
  const p=e.data.project,stage=Number(e.data.stage);
  if(p?.schema!=='luli-map-editor-v1'||!Array.isArray(p.levels)||!Number.isInteger(stage)||stage<0||stage>=p.levels.length){parentWindow.postMessage({type:'luli-error',message:'Projeto ou fase inválida.'},origin);return;}
  started=true;window.LULI_CAMPAIGN=p;window.__LULI_STUDIO_TEST={stage};
  const script=document.createElement('script');script.src='studio-alpha2-preview-engine.js';script.onerror=()=>parentWindow.postMessage({type:'luli-error',message:'Motor de prévia não encontrado. Execute Preparar Studio.'},origin);document.body.append(script);
 });
 parentWindow.postMessage({type:'luli-ready'},origin);
})();
