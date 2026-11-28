/**
 * Visual design mode for the sandboxed preview. The script sits idle until the
 * parent posts {designMode:true}; then hovering outlines elements and a click
 * reports the element instead of running the app's own handler.
 */
export interface DesignPick {
  selector: string;
  tag: string;
  text: string;
  color: string;
  background: string;
  fontSize: string;
  fontWeight: string;
  radius: string;
  padding: string;
  html: string;
  lineHeight?: string;
  textAlign?: string;
  margin?: string;
}

export interface DesignChange {
  text?: string;
  color?: string;
  background?: string;
  fontSize?: string;
  fontWeight?: string;
  radius?: string;
  padding?: string;
  lineHeight?: string;
  textAlign?: string;
  margin?: string;
}

export const DESIGN_SCRIPT = `<script>(function(){
var on=false,hover=null,picked=null,originals=new WeakMap();
var box=document.createElement('div');
box.style.cssText='position:fixed;pointer-events:none;z-index:2147483647;border:2px solid #7c3aed;background:rgba(124,58,237,.08);border-radius:4px;display:none;transition:all .06s';
function path(el){if(el===document.body)return 'body';var p=[];while(el&&el.nodeType===1&&el!==document.body){var s=el.tagName.toLowerCase();var i=1,n=el;while((n=n.previousElementSibling))if(n.tagName===el.tagName)i++;p.unshift(s+':nth-of-type('+i+')');el=el.parentElement;}return 'body > '+p.join(' > ');}
function place(el){if(!el){box.style.display='none';return;}var r=el.getBoundingClientRect();box.style.display='block';box.style.left=r.left+'px';box.style.top=r.top+'px';box.style.width=r.width+'px';box.style.height=r.height+'px';}
function rgb(c){var m=/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?/.exec(c);if(!m)return '';if(m[4]==='0')return '';return '#'+[m[1],m[2],m[3]].map(function(v){return (+v).toString(16).padStart(2,'0');}).join('');}
document.addEventListener('mouseover',function(e){if(!on)return;hover=e.target;place(hover);},true);
document.addEventListener('click',function(e){if(!on)return;e.preventDefault();e.stopPropagation();picked=e.target;if(!originals.has(picked))originals.set(picked,{style:picked.getAttribute('style'),text:picked.textContent});var cs=getComputedStyle(picked);
parent.postMessage({source:'whiterchat-preview',designPick:{selector:path(picked),tag:picked.tagName.toLowerCase(),text:picked.children.length?'':(picked.textContent||'').trim().slice(0,500),color:rgb(cs.color),background:rgb(cs.backgroundColor),fontSize:cs.fontSize,fontWeight:cs.fontWeight,radius:cs.borderRadius,padding:cs.padding,lineHeight:cs.lineHeight,textAlign:cs.textAlign,margin:cs.margin,html:picked.outerHTML.slice(0,600)}},'*');},true);
window.addEventListener('message',function(e){var d=e.data;if(e.source!==parent||!d||d.source!=='whiterchat-parent')return;
if('designMode' in d){on=!!d.designMode;if(!box.parentNode)document.body.appendChild(box);if(!on)place(null);document.body.style.cursor=on?'crosshair':'';}
if(d.designReset){var reset=document.querySelector(d.designReset);var original=reset&&originals.get(reset);if(original){if(original.style===null)reset.removeAttribute('style');else reset.setAttribute('style',original.style);if(!reset.children.length)reset.textContent=original.text;place(reset);}}
if(d.designApply){var el=document.querySelector(d.designApply.selector);if(!el)return;var c=d.designApply.change;if(!originals.has(el))originals.set(el,{style:el.getAttribute('style'),text:el.textContent});
if(c.text!==undefined&&!el.children.length)el.textContent=c.text;if(c.color)el.style.color=c.color;if(c.background)el.style.backgroundColor=c.background;if(c.fontSize)el.style.fontSize=c.fontSize;if(c.fontWeight)el.style.fontWeight=c.fontWeight;if(c.radius)el.style.borderRadius=c.radius;if(c.padding)el.style.padding=c.padding;if(c.lineHeight)el.style.lineHeight=c.lineHeight;if(c.textAlign)el.style.textAlign=c.textAlign;if(c.margin)el.style.margin=c.margin;place(el);}});
})();</script>`;

/** Turns visual edits into a precise instruction for the AI to write into the source files. */
export function describeDesignChange(pick: DesignPick, change: DesignChange): string {
  const lines: string[] = [];
  if (change.text !== undefined && change.text !== pick.text) lines.push(`- text: "${change.text}"`);
  if (change.color && change.color !== pick.color) lines.push(`- text color: ${change.color}`);
  if (change.background && change.background !== pick.background)
    lines.push(`- background color: ${change.background}`);
  if (change.fontSize && change.fontSize !== pick.fontSize) lines.push(`- font size: ${change.fontSize}`);
  if (change.fontWeight && change.fontWeight !== pick.fontWeight)
    lines.push(`- font weight: ${change.fontWeight}`);
  if (change.radius && change.radius !== pick.radius) lines.push(`- corner radius: ${change.radius}`);
  if (change.padding && change.padding !== pick.padding) lines.push(`- padding: ${change.padding}`);
  if (change.lineHeight && change.lineHeight !== pick.lineHeight) lines.push(`- line height: ${change.lineHeight}`);
  if (change.textAlign && change.textAlign !== pick.textAlign) lines.push(`- text alignment: ${change.textAlign}`);
  if (change.margin && change.margin !== pick.margin) lines.push(`- margin: ${change.margin}`);
  if (!lines.length) return "";
  return [
    `Visual edit from design mode. Update ONLY this element (<${pick.tag}>, CSS path \`${pick.selector}\`) in the source files:`,
    "```html",
    pick.html,
    "```",
    "Apply:",
    ...lines,
    "Keep everything else unchanged.",
  ].join("\n");
}
