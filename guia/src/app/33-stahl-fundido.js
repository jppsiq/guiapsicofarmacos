/* ---------- camada Stahl fundida ao texto principal: cada item vindo do Stahl leva o selo no próprio item ---------- */
const stN=(f,k)=>arr((f.stahl||{})[k]);
const ST_MINI='<span class="st-tag st-mini" title="Conteúdo baseado no Stahl’s Prescriber’s Guide, 6.ª edição (2017)">Stahl</span>';
const listaSt=(a,b)=>(arr(a).length||arr(b).length)?'<ul>'+arr(a).map(x=>'<li>'+md(x)+'</li>').join('')+arr(b).map(x=>'<li class="st-li">'+md(x)+' '+ST_MINI+'</li>').join('')+'</ul>':'';

