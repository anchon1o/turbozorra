// Papá Noel e Papá Noxo de fronte, o mesmo debuxo que en cagando (salon.js)
const NOXO_T = '#1A1016';
let nNoel = 0;
function retratoNoel(malo) {
  const T = NOXO_T;
  const i='pn'+(nNoel++), v=malo?{a:'#5A5A62',b:'#34343A',c:'#17171B',m:'#5B2A86',m2:'#3E1C68',n1:'#D8EE8E',n2:'#8FB04A',b1:'#E4E1D6',b2:'#B9B5A6'}:{a:'#FF6A5C',b:'#D9322B',c:'#8E1520',m:'#2FA765',m2:'#17683F',n1:'#FFB3A0',n2:'#E8705E',b1:'#FFFFFF',b2:'#D3DDEE'};
  const S=`stroke="${T}" stroke-linejoin="round" stroke-linecap="round"`;
  const g=(id,a,b,c,r)=>r?`<radialGradient id="${i+id}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`:`<linearGradient id="${i+id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const u=id=>`url(#${i+id})`;
  const ollo=x=>`<g class="pn-ollo"><ellipse cx="${x}" cy="97" rx="6.4" ry="8.6" fill="${T}"/><circle cx="${x-2}" cy="93.5" r="2.7" fill="#fff"/><circle cx="${x+2.4}" cy="100.5" r="1.4" fill="#fff" opacity=".85"/></g>`;
  return `<svg viewBox="0 0 220 214" class="pers" xmlns="http://www.w3.org/2000/svg"><defs>${g('r',v.a,v.b,v.c)}${g('p','#FFE3C6','#F8C79E','#DE9468',1)}${g('n',v.n1,v.n2,malo?'#5F7A2A':'#B9443A',1)}${g('b',v.b1,v.b1,v.b2,1)}${g('m',malo?'#8350B0':'#5CD08F',v.m,v.m2,1)}</defs>
   <path d="M14 224Q14 166 62 156H158Q206 166 206 224Z" fill="${u('r')}" ${S} stroke-width="6"/><path d="M150 160Q190 170 196 224H172Q172 184 146 166Z" fill="${v.c}" opacity=".45"/>
   <g transform="translate(222 0) scale(-1 1)"><g class="pn-man"><path d="M170 222Q170 190 178 160L206 164Q210 196 206 222Z" fill="${u('r')}" ${S} stroke-width="6"/>
     <path d="M176 134Q166 128 164 116Q163 106 171 106Q178 107 180 116Q176 86 193 84Q212 83 212 108Q212 128 206 142Z" fill="${u('m')}" ${S} stroke-width="5.5"/><path d="M187 95Q193 90 200 94" stroke="#fff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>
     <path d="M172 140Q170 130 180 133Q186 126 194 132Q204 128 208 137Q216 142 210 151Q208 160 198 156Q190 163 182 156Q170 156 172 140Z" fill="${u('b')}" ${S} stroke-width="5"/></g></g>
   <path d="M56 84Q44 100 47 118Q36 128 46 143Q42 160 60 166Q64 184 84 184Q94 200 110 203Q126 200 136 184Q156 184 160 166Q178 160 174 143Q184 128 173 118Q176 100 164 84Z" fill="${u('b')}" ${S} stroke-width="6"/>
   <path d="M62 138Q60 152 74 158M84 160Q84 176 98 180M158 138Q160 152 146 158M136 160Q136 176 122 180M110 168V188" stroke="${v.b2}" stroke-width="5" fill="none" stroke-linecap="round"/>
   <path d="M64 84Q60 128 82 138Q110 148 138 138Q160 128 156 84Z" fill="${u('p')}"/>
   <circle cx="76" cy="115" r="11" fill="${malo?'#A9C25A':'#FF7E70'}" opacity=".5"/><circle cx="144" cy="115" r="11" fill="${malo?'#A9C25A':'#FF7E70'}" opacity=".5"/>
   ${ollo(90)}${ollo(130)}
   ${malo?`<path d="M74 78L102 90M146 78L118 90" ${S} stroke-width="13"/><path d="M75 78L101 89M145 78L119 89" stroke="${v.b1}" stroke-width="7" stroke-linecap="round"/>`
         :`<path d="M76 82Q88 71 101 80M119 80Q132 71 144 82" ${S} stroke-width="13" fill="none"/><path d="M76 82Q88 71 101 80M119 80Q132 71 144 82" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`}
   ${malo?`<path d="M92 146Q110 132 128 146Q110 152 92 146Z" fill="#5A0F14" ${S} stroke-width="4.5"/><path d="M99 143L102 150L106 141ZM121 143L118 150L114 141Z" fill="#fff"/>`
         :`<path d="M90 134Q110 142 130 134Q129 159 110 160Q91 159 90 134Z" fill="#7A1420" ${S} stroke-width="4.5"/><path d="M98 151Q110 143 122 151Q118 158 110 158Q102 158 98 151Z" fill="#F2716B"/>`}
   <path d="M110 122Q96 114 84 122Q72 134 56 128Q62 148 84 146Q102 144 110 132Q118 144 136 146Q158 148 164 128Q148 134 136 122Q124 114 110 122Z" fill="${u('b')}" ${S} stroke-width="5"/>
   <path d="M70 137Q84 139 94 130M150 137Q136 139 126 130" stroke="${v.b2}" stroke-width="4" fill="none" stroke-linecap="round"/>
   <ellipse cx="110" cy="112" rx="13.5" ry="11.5" fill="${u('n')}" ${S} stroke-width="4.5"/><ellipse cx="105.5" cy="108" rx="4" ry="2.8" fill="#fff" opacity=".8"/>
   <path d="M58 64Q62 12 116 8Q160 8 178 44Q188 58 188 84L172 86Q170 66 156 58L162 68Z" fill="${u('r')}" ${S} stroke-width="6"/><path d="M128 20Q152 32 160 58M140 18Q166 30 175 62" stroke="${v.c}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><path d="M76 46Q84 24 106 19" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".4"/>
   <path d="M52 76Q42 66 53 58Q58 46 72 52Q82 42 94 49Q106 40 118 48Q132 42 142 51Q156 46 162 57Q176 62 168 74Q164 86 150 80Q138 87 126 79Q112 86 100 79Q86 87 76 80Q60 88 52 76Z" fill="${u('b')}" ${S} stroke-width="5.5"/>
   <circle cx="181" cy="92" r="14" fill="${u('b')}" ${S} stroke-width="5"/>
  </svg>`;
}


