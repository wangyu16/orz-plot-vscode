"use strict";var ue=Object.create;var B=Object.defineProperty;var ge=Object.getOwnPropertyDescriptor;var de=Object.getOwnPropertyNames;var me=Object.getPrototypeOf,he=Object.prototype.hasOwnProperty;var ve=(e,n)=>{for(var i in n)B(e,i,{get:n[i],enumerable:!0})},J=(e,n,i,t)=>{if(n&&typeof n=="object"||typeof n=="function")for(let r of de(n))!he.call(e,r)&&r!==i&&B(e,r,{get:()=>n[r],enumerable:!(t=ge(n,r))||t.enumerable});return e};var G=(e,n,i)=>(i=e!=null?ue(me(e)):{},J(n||!e||!e.__esModule?B(i,"default",{value:e,enumerable:!0}):i,e)),be=e=>J(B({},"__esModule",{value:!0}),e);var Ye={};ve(Ye,{activate:()=>Je,deactivate:()=>Ge});module.exports=be(Ye);var le=G(require("vscode"));var p=G(require("vscode"));function U(e,n=!1){let i=e.length,t=0,r="",s=0,l=16,d=0,g=0,b=0,w=0,m=0;function j(o,v){let y=0,f=0;for(;y<o||!v;){let a=e.charCodeAt(t);if(a>=48&&a<=57)f=f*16+a-48;else if(a>=65&&a<=70)f=f*16+a-65+10;else if(a>=97&&a<=102)f=f*16+a-97+10;else break;t++,y++}return y<o&&(f=-1),f}function x(o){t=o,r="",s=0,l=16,m=0}function E(){let o=t;if(e.charCodeAt(t)===48)t++;else for(t++;t<e.length&&A(e.charCodeAt(t));)t++;if(t<e.length&&e.charCodeAt(t)===46)if(t++,t<e.length&&A(e.charCodeAt(t)))for(t++;t<e.length&&A(e.charCodeAt(t));)t++;else return m=3,e.substring(o,t);let v=t;if(t<e.length&&(e.charCodeAt(t)===69||e.charCodeAt(t)===101))if(t++,(t<e.length&&e.charCodeAt(t)===43||e.charCodeAt(t)===45)&&t++,t<e.length&&A(e.charCodeAt(t))){for(t++;t<e.length&&A(e.charCodeAt(t));)t++;v=t}else m=3;return e.substring(o,v)}function S(){let o="",v=t;for(;;){if(t>=i){o+=e.substring(v,t),m=2;break}let y=e.charCodeAt(t);if(y===34){o+=e.substring(v,t),t++;break}if(y===92){if(o+=e.substring(v,t),t++,t>=i){m=2;break}switch(e.charCodeAt(t++)){case 34:o+='"';break;case 92:o+="\\";break;case 47:o+="/";break;case 98:o+="\b";break;case 102:o+="\f";break;case 110:o+=`
`;break;case 114:o+="\r";break;case 116:o+="	";break;case 117:let a=j(4,!0);a>=0?o+=String.fromCharCode(a):m=4;break;default:m=5}v=t;continue}if(y>=0&&y<=31)if(L(y)){o+=e.substring(v,t),m=2;break}else m=6;t++}return o}function u(){if(r="",m=0,s=t,g=d,w=b,t>=i)return s=i,l=17;let o=e.charCodeAt(t);if(P(o)){do t++,r+=String.fromCharCode(o),o=e.charCodeAt(t);while(P(o));return l=15}if(L(o))return t++,r+=String.fromCharCode(o),o===13&&e.charCodeAt(t)===10&&(t++,r+=`
`),d++,b=t,l=14;switch(o){case 123:return t++,l=1;case 125:return t++,l=2;case 91:return t++,l=3;case 93:return t++,l=4;case 58:return t++,l=6;case 44:return t++,l=5;case 34:return t++,r=S(),l=10;case 47:let v=t-1;if(e.charCodeAt(t+1)===47){for(t+=2;t<i&&!L(e.charCodeAt(t));)t++;return r=e.substring(v,t),l=12}if(e.charCodeAt(t+1)===42){t+=2;let y=i-1,f=!1;for(;t<y;){let a=e.charCodeAt(t);if(a===42&&e.charCodeAt(t+1)===47){t+=2,f=!0;break}t++,L(a)&&(a===13&&e.charCodeAt(t)===10&&t++,d++,b=t)}return f||(t++,m=1),r=e.substring(v,t),l=13}return r+=String.fromCharCode(o),t++,l=16;case 45:if(r+=String.fromCharCode(o),t++,t===i||!A(e.charCodeAt(t)))return l=16;case 48:case 49:case 50:case 51:case 52:case 53:case 54:case 55:case 56:case 57:return r+=E(),l=11;default:for(;t<i&&k(o);)t++,o=e.charCodeAt(t);if(s!==t){switch(r=e.substring(s,t),r){case"true":return l=8;case"false":return l=9;case"null":return l=7}return l=16}return r+=String.fromCharCode(o),t++,l=16}}function k(o){if(P(o)||L(o))return!1;switch(o){case 125:case 93:case 123:case 91:case 34:case 58:case 44:case 47:return!1}return!0}function T(){let o;do o=u();while(o>=12&&o<=15);return o}return{setPosition:x,getPosition:()=>t,scan:n?T:u,getToken:()=>l,getTokenValue:()=>r,getTokenOffset:()=>s,getTokenLength:()=>t-s,getTokenStartLine:()=>g,getTokenStartCharacter:()=>s-w,getTokenError:()=>m}}function P(e){return e===32||e===9}function L(e){return e===10||e===13}function A(e){return e>=48&&e<=57}var Y;(function(e){e[e.lineFeed=10]="lineFeed",e[e.carriageReturn=13]="carriageReturn",e[e.space=32]="space",e[e._0=48]="_0",e[e._1=49]="_1",e[e._2=50]="_2",e[e._3=51]="_3",e[e._4=52]="_4",e[e._5=53]="_5",e[e._6=54]="_6",e[e._7=55]="_7",e[e._8=56]="_8",e[e._9=57]="_9",e[e.a=97]="a",e[e.b=98]="b",e[e.c=99]="c",e[e.d=100]="d",e[e.e=101]="e",e[e.f=102]="f",e[e.g=103]="g",e[e.h=104]="h",e[e.i=105]="i",e[e.j=106]="j",e[e.k=107]="k",e[e.l=108]="l",e[e.m=109]="m",e[e.n=110]="n",e[e.o=111]="o",e[e.p=112]="p",e[e.q=113]="q",e[e.r=114]="r",e[e.s=115]="s",e[e.t=116]="t",e[e.u=117]="u",e[e.v=118]="v",e[e.w=119]="w",e[e.x=120]="x",e[e.y=121]="y",e[e.z=122]="z",e[e.A=65]="A",e[e.B=66]="B",e[e.C=67]="C",e[e.D=68]="D",e[e.E=69]="E",e[e.F=70]="F",e[e.G=71]="G",e[e.H=72]="H",e[e.I=73]="I",e[e.J=74]="J",e[e.K=75]="K",e[e.L=76]="L",e[e.M=77]="M",e[e.N=78]="N",e[e.O=79]="O",e[e.P=80]="P",e[e.Q=81]="Q",e[e.R=82]="R",e[e.S=83]="S",e[e.T=84]="T",e[e.U=85]="U",e[e.V=86]="V",e[e.W=87]="W",e[e.X=88]="X",e[e.Y=89]="Y",e[e.Z=90]="Z",e[e.asterisk=42]="asterisk",e[e.backslash=92]="backslash",e[e.closeBrace=125]="closeBrace",e[e.closeBracket=93]="closeBracket",e[e.colon=58]="colon",e[e.comma=44]="comma",e[e.dot=46]="dot",e[e.doubleQuote=34]="doubleQuote",e[e.minus=45]="minus",e[e.openBrace=123]="openBrace",e[e.openBracket=91]="openBracket",e[e.plus=43]="plus",e[e.slash=47]="slash",e[e.formFeed=12]="formFeed",e[e.tab=9]="tab"})(Y||(Y={}));var we=new Array(20).fill(0).map((e,n)=>" ".repeat(n)),O=200,ke={" ":{"\n":new Array(O).fill(0).map((e,n)=>`
`+" ".repeat(n)),"\r":new Array(O).fill(0).map((e,n)=>"\r"+" ".repeat(n)),"\r\n":new Array(O).fill(0).map((e,n)=>`\r
`+" ".repeat(n))},"	":{"\n":new Array(O).fill(0).map((e,n)=>`
`+"	".repeat(n)),"\r":new Array(O).fill(0).map((e,n)=>"\r"+"	".repeat(n)),"\r\n":new Array(O).fill(0).map((e,n)=>`\r
`+"	".repeat(n))}};var N;(function(e){e.DEFAULT={allowTrailingComma:!1}})(N||(N={}));function X(e,n=[],i=N.DEFAULT){let t=null,r=[],s=[];function l(g){Array.isArray(r)?r.push(g):t!==null&&(r[t]=g)}return q(e,{onObjectBegin:()=>{let g={};l(g),s.push(r),r=g,t=null},onObjectProperty:g=>{t=g},onObjectEnd:()=>{r=s.pop()},onArrayBegin:()=>{let g=[];l(g),s.push(r),r=g,t=null},onArrayEnd:()=>{r=s.pop()},onLiteralValue:l,onError:(g,b,w)=>{n.push({error:g,offset:b,length:w})}},i),r[0]}function q(e,n,i=N.DEFAULT){let t=U(e,!1),r=[],s=0;function l(c){return c?()=>s===0&&c(t.getTokenOffset(),t.getTokenLength(),t.getTokenStartLine(),t.getTokenStartCharacter()):()=>!0}function d(c){return c?h=>s===0&&c(h,t.getTokenOffset(),t.getTokenLength(),t.getTokenStartLine(),t.getTokenStartCharacter()):()=>!0}function g(c){return c?h=>s===0&&c(h,t.getTokenOffset(),t.getTokenLength(),t.getTokenStartLine(),t.getTokenStartCharacter(),()=>r.slice()):()=>!0}function b(c){return c?()=>{s>0?s++:c(t.getTokenOffset(),t.getTokenLength(),t.getTokenStartLine(),t.getTokenStartCharacter(),()=>r.slice())===!1&&(s=1)}:()=>!0}function w(c){return c?()=>{s>0&&s--,s===0&&c(t.getTokenOffset(),t.getTokenLength(),t.getTokenStartLine(),t.getTokenStartCharacter())}:()=>!0}let m=b(n.onObjectBegin),j=g(n.onObjectProperty),x=w(n.onObjectEnd),E=b(n.onArrayBegin),S=w(n.onArrayEnd),u=g(n.onLiteralValue),k=d(n.onSeparator),T=l(n.onComment),o=d(n.onError),v=i&&i.disallowComments,y=i&&i.allowTrailingComma;function f(){for(;;){let c=t.scan();switch(t.getTokenError()){case 4:a(14);break;case 5:a(15);break;case 3:a(13);break;case 1:v||a(11);break;case 2:a(12);break;case 6:a(16);break}switch(c){case 12:case 13:v?a(10):T();break;case 16:a(1);break;case 15:case 14:break;default:return c}}}function a(c,h=[],R=[]){if(o(c),h.length+R.length>0){let $=t.getToken();for(;$!==17;){if(h.indexOf($)!==-1){f();break}else if(R.indexOf($)!==-1)break;$=f()}}}function _(c){let h=t.getTokenValue();return c?u(h):(j(h),r.push(h)),f(),!0}function ae(){switch(t.getToken()){case 11:let c=t.getTokenValue(),h=Number(c);isNaN(h)&&(a(2),h=0),u(h);break;case 7:u(null);break;case 8:u(!0);break;case 9:u(!1);break;default:return!1}return f(),!0}function ce(){return t.getToken()!==10?(a(3,[],[2,5]),!1):(_(!1),t.getToken()===6?(k(":"),f(),F()||a(4,[],[2,5])):a(5,[],[2,5]),r.pop(),!0)}function fe(){m(),f();let c=!1;for(;t.getToken()!==2&&t.getToken()!==17;){if(t.getToken()===5){if(c||a(4,[],[]),k(","),f(),t.getToken()===2&&y)break}else c&&a(6,[],[]);ce()||a(4,[],[2,5]),c=!0}return x(),t.getToken()!==2?a(7,[2],[]):f(),!0}function pe(){E(),f();let c=!0,h=!1;for(;t.getToken()!==4&&t.getToken()!==17;){if(t.getToken()===5){if(h||a(4,[],[]),k(","),f(),t.getToken()===4&&y)break}else h&&a(6,[],[]);c?(r.push(0),c=!1):r[r.length-1]++,F()||a(4,[],[4,5]),h=!0}return S(),c||r.pop(),t.getToken()!==4?a(8,[4],[]):f(),!0}function F(){switch(t.getToken()){case 3:return pe();case 1:return fe();case 10:return _(!0);default:return ae()}}return f(),t.getToken()===17?i.allowEmptyContent?!0:(a(4,[],[]),!1):F()?(t.getToken()!==17&&a(9,[],[]),!0):(a(4,[],[]),!1)}var Q;(function(e){e[e.None=0]="None",e[e.UnexpectedEndOfComment=1]="UnexpectedEndOfComment",e[e.UnexpectedEndOfString=2]="UnexpectedEndOfString",e[e.UnexpectedEndOfNumber=3]="UnexpectedEndOfNumber",e[e.InvalidUnicode=4]="InvalidUnicode",e[e.InvalidEscapeCharacter=5]="InvalidEscapeCharacter",e[e.InvalidCharacter=6]="InvalidCharacter"})(Q||(Q={}));var Z;(function(e){e[e.OpenBraceToken=1]="OpenBraceToken",e[e.CloseBraceToken=2]="CloseBraceToken",e[e.OpenBracketToken=3]="OpenBracketToken",e[e.CloseBracketToken=4]="CloseBracketToken",e[e.CommaToken=5]="CommaToken",e[e.ColonToken=6]="ColonToken",e[e.NullKeyword=7]="NullKeyword",e[e.TrueKeyword=8]="TrueKeyword",e[e.FalseKeyword=9]="FalseKeyword",e[e.StringLiteral=10]="StringLiteral",e[e.NumericLiteral=11]="NumericLiteral",e[e.LineCommentTrivia=12]="LineCommentTrivia",e[e.BlockCommentTrivia=13]="BlockCommentTrivia",e[e.LineBreakTrivia=14]="LineBreakTrivia",e[e.Trivia=15]="Trivia",e[e.Unknown=16]="Unknown",e[e.EOF=17]="EOF"})(Z||(Z={}));var I=X;var K;(function(e){e[e.InvalidSymbol=1]="InvalidSymbol",e[e.InvalidNumberFormat=2]="InvalidNumberFormat",e[e.PropertyNameExpected=3]="PropertyNameExpected",e[e.ValueExpected=4]="ValueExpected",e[e.ColonExpected=5]="ColonExpected",e[e.CommaExpected=6]="CommaExpected",e[e.CloseBraceExpected=7]="CloseBraceExpected",e[e.CloseBracketExpected=8]="CloseBracketExpected",e[e.EndOfFileExpected=9]="EndOfFileExpected",e[e.InvalidCommentToken=10]="InvalidCommentToken",e[e.UnexpectedEndOfComment=11]="UnexpectedEndOfComment",e[e.UnexpectedEndOfString=12]="UnexpectedEndOfString",e[e.UnexpectedEndOfNumber=13]="UnexpectedEndOfNumber",e[e.InvalidUnicode=14]="InvalidUnicode",e[e.InvalidEscapeCharacter=15]="InvalidEscapeCharacter",e[e.InvalidCharacter=16]="InvalidCharacter"})(K||(K={}));var z="orz-chart-meta",je="application/orz-plot+jsonc";function D(e){let n=C(e);return n!==null?n:$e(e)}function C(e){let n=/<script[^>]*id=["']orz-chart-meta["'][^>]*type=["']application\/orz-plot\+jsonc["'][^>]*>([\s\S]*?)<\/script>/i,i=/<script[^>]*type=["']application\/orz-plot\+jsonc["'][^>]*id=["']orz-chart-meta["'][^>]*>([\s\S]*?)<\/script>/i,t=e.match(n)??e.match(i);return t?t[1].replace(/<\\\/script/gi,"</script").trim():null}function $e(e){let n=/<metadata[^>]*id=["']orz-chart-meta["'][^>]*>\s*<!\[CDATA\[([\s\S]*?)]]>\s*<\/metadata>/,i=e.match(n);if(i)return i[1];let t=/<metadata[^>]*>\s*<!\[CDATA\[([\s\S]*?)]]>\s*<\/metadata>/,r=[...e.matchAll(/<metadata([^>]*)>([\s\S]*?)<\/metadata>/g)];for(let s of r)if(s[1].includes(z)){let l=s[2],d=l.match(/<!\[CDATA\[([\s\S]*?)]]>/);return d?d[1]:l.trim()||null}return null}function V(e,n){let i=800,t=500;try{let l=I(e);i=l?.layout?.width??800,t=l?.layout?.height??500}catch{}let r=e.replace(/]]>/g,"]]]]><![CDATA[>"),s=`
  <metadata id="${z}">
    <![CDATA[${r}]]>
  </metadata>`;return Be(n,s,i,t)}function W(e,n){let{width:i,height:t,title:r}=Ne(e),s=Ie(e),l=Me(r),d=n.trim()!==""?n:`<div id="orz-chart-rendered" style="width:${i}px;height:${t}px;"></div>`;return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="generator" content="orz-plot">
  <title>${l}</title>
  <style>
    html, body { margin: 0; padding: 0; }
    body { background: #ffffff; }
    .orz-plot-frame { position: relative; overflow: visible; }
    .orz-plot-frame > svg { position: absolute; display: block; overflow: visible; }
  </style>
</head>
<body>
  <script id="${z}" type="${je}">
${s}
  </script>
  ${d}
</body>
</html>`}function Be(e,n,i,t){if(!e||e.trim()==="")return`<svg xmlns="http://www.w3.org/2000/svg" width="${i}" height="${t}" viewBox="0 0 ${i} ${t}" overflow="visible">${n}
  <rect width="${i}" height="${t}" fill="none"/>
</svg>`;let r=e.trim();if(!r.startsWith("<svg"))return`<svg xmlns="http://www.w3.org/2000/svg" width="${i}" height="${t}" viewBox="0 0 ${i} ${t}" overflow="visible">${n}
  ${r}
</svg>`;let s=r.match(/^<svg\b[^>]*>/i);return s?`${Ue(s[0],i,t)}${n}
  <!-- Rendered SVG nodes (auto-generated from JSON metadata \u2014 do not edit manually) -->${r.slice(s[0].length)}`:`<svg xmlns="http://www.w3.org/2000/svg" width="${i}" height="${t}" viewBox="0 0 ${i} ${t}" overflow="visible">${n}
  ${r}
</svg>`}function Ue(e,n,i){let t=e;return/\bxmlns=/.test(t)||(t=t.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"')),/\bwidth=/.test(t)||(t=t.replace("<svg",`<svg width="${n}"`)),/\bheight=/.test(t)||(t=t.replace("<svg",`<svg height="${i}"`)),/\bviewBox=/.test(t)||(t=t.replace("<svg",`<svg viewBox="0 0 ${n} ${i}"`)),/\boverflow=/.test(t)?t=t.replace(/\boverflow=(['"]).*?\1/i,'overflow="visible"'):t=t.replace("<svg",'<svg overflow="visible"'),t}function H(e){let n=e.trim();if(n.startsWith("<"))return/<html[\s>]/i.test(n)||/<!doctype\s+html/i.test(n)?C(n)!==null?"full-html":"unknown":/<svg[\s>]/i.test(n)?"legacy-svg":"unknown";try{let i=[],t=I(n,i);if(i.length===0&&t&&Array.isArray(t.data))return"bare-jsonc"}catch{}return"unknown"}function Ne(e){let n=800,i=500,t="orz-plot chart";try{let r=I(e);n=r?.layout?.width??n,i=r?.layout?.height??i;let s=typeof r?.layout?.title=="string"?r.layout.title:r?.layout?.title?.text;typeof s=="string"&&s.trim()!==""&&(t=s)}catch{}return{width:n,height:i,title:t}}function Ie(e){return e.replace(/<\/script/gi,"<\\/script")}function Me(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var ee=`{
  // Grouped bar chart \u2014 edit "x" for categories, "y" for values
  "data": [
    {
      "type": "bar",
      "name": "Group A",
      "x": ["Category 1", "Category 2", "Category 3", "Category 4"],
      "y": [42, 18, 35, 27],
      "marker": { "color": "#4C78A8" }
    },
    {
      "type": "bar",
      "name": "Group B",
      "x": ["Category 1", "Category 2", "Category 3", "Category 4"],
      "y": [29, 44, 21, 38],
      "marker": { "color": "#F58518" }
    }
  ],
  "layout": {
    "title": { "text": "Grouped Bar Chart" },
    "width": 800,
    "height": 500,
    "barmode": "group",
    "xaxis": { "title": { "text": "Category" } },
    "yaxis": { "title": { "text": "Value" } },
    "showlegend": true
  }
}
`;var te=`{
  // Multi-line time series \u2014 dates in ISO format "YYYY-MM-DD"
  "data": [
    {
      "type": "scatter",
      "mode": "lines",
      "name": "Series A",
      "x": ["2024-01", "2024-02", "2024-03", "2024-04", "2024-05", "2024-06"],
      "y": [12, 19, 15, 28, 22, 35],
      "line": { "color": "#4C78A8", "width": 2 }
    },
    {
      "type": "scatter",
      "mode": "lines",
      "name": "Series B",
      "x": ["2024-01", "2024-02", "2024-03", "2024-04", "2024-05", "2024-06"],
      "y": [8, 14, 20, 16, 31, 25],
      "line": { "color": "#F58518", "width": 2 }
    }
  ],
  "layout": {
    "title": { "text": "Time Series" },
    "width": 800,
    "height": 500,
    "xaxis": {
      "title": { "text": "Month" },
      "tickformat": "%Y-%m"
    },
    "yaxis": { "title": { "text": "Value" } },
    "showlegend": true
  }
}
`;var ne=`{
  // XY scatter \u2014 each point is (x, y); color-code groups with separate traces
  "data": [
    {
      "type": "scatter",
      "mode": "markers",
      "name": "Group A",
      "x": [1.2, 2.5, 3.1, 4.8, 5.3, 6.7],
      "y": [4.1, 5.8, 3.9, 7.2, 6.5, 8.1],
      "marker": { "size": 10, "color": "#4C78A8", "opacity": 0.8 }
    },
    {
      "type": "scatter",
      "mode": "markers",
      "name": "Group B",
      "x": [1.8, 2.9, 3.7, 4.2, 5.9, 7.1],
      "y": [2.3, 3.7, 5.1, 4.4, 6.0, 7.8],
      "marker": { "size": 10, "color": "#F58518", "opacity": 0.8 }
    }
  ],
  "layout": {
    "title": { "text": "Scatter Plot" },
    "width": 800,
    "height": 500,
    "xaxis": { "title": { "text": "X axis" } },
    "yaxis": { "title": { "text": "Y axis" } },
    "showlegend": true
  }
}
`;var re=`{
  // Pie chart \u2014 set "hole": 0.4 to make it a donut
  "data": [
    {
      "type": "pie",
      "labels": ["Slice A", "Slice B", "Slice C", "Slice D", "Slice E"],
      "values": [35, 25, 20, 12, 8],
      "hole": 0,
      "textinfo": "label+percent",
      "marker": {
        "colors": ["#4C78A8", "#F58518", "#54A24B", "#E45756", "#B279A2"]
      }
    }
  ],
  "layout": {
    "title": { "text": "Pie Chart" },
    "width": 800,
    "height": 500,
    "showlegend": true
  }
}
`;var ie=`{
  // 2D heatmap \u2014 z[i][j] is the value at row i, column j
  // Change "colorscale" to any of: Viridis, Plasma, Inferno, Blues, Reds, RdBu, etc.
  "data": [
    {
      "type": "heatmap",
      "x": ["A", "B", "C", "D", "E"],
      "y": ["Row 1", "Row 2", "Row 3", "Row 4"],
      "z": [
        [1, 5, 3, 8, 2],
        [4, 9, 7, 2, 6],
        [8, 3, 5, 1, 9],
        [2, 7, 4, 6, 3]
      ],
      "colorscale": "Viridis",
      "showscale": true
    }
  ],
  "layout": {
    "title": { "text": "Heatmap" },
    "width": 800,
    "height": 500,
    "xaxis": { "title": { "text": "Column" } },
    "yaxis": { "title": { "text": "Row" } }
  }
}
`;var oe=`{
  // Histogram \u2014 provide raw data in "x", Plotly bins automatically
  // Adjust "nbinsx" to control bin count
  "data": [
    {
      "type": "histogram",
      "name": "Distribution",
      "x": [
        2.1, 2.5, 2.8, 3.0, 3.2, 3.4, 3.6, 3.8, 4.0, 4.2,
        4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 5.0, 5.1, 5.2, 5.4,
        5.5, 5.6, 5.8, 6.0, 6.2, 6.5, 6.8, 7.0, 7.5, 8.1
      ],
      "nbinsx": 10,
      "marker": { "color": "#4C78A8", "opacity": 0.8 }
    }
  ],
  "layout": {
    "title": { "text": "Histogram" },
    "width": 800,
    "height": 500,
    "xaxis": { "title": { "text": "Value" } },
    "yaxis": { "title": { "text": "Count" } },
    "bargap": 0.05
  }
}
`;var se=`{
  // Stacked area chart \u2014 "fill": "tozeroy" fills to x-axis, "tonexty" stacks onto previous trace
  "data": [
    {
      "type": "scatter",
      "mode": "lines",
      "name": "Series A",
      "x": [1, 2, 3, 4, 5, 6, 7, 8],
      "y": [3, 5, 4, 7, 6, 8, 7, 9],
      "fill": "tozeroy",
      "line": { "color": "#4C78A8" }
    },
    {
      "type": "scatter",
      "mode": "lines",
      "name": "Series B",
      "x": [1, 2, 3, 4, 5, 6, 7, 8],
      "y": [2, 3, 5, 4, 6, 5, 7, 6],
      "fill": "tonexty",
      "line": { "color": "#F58518" }
    }
  ],
  "layout": {
    "title": { "text": "Area Chart" },
    "width": 800,
    "height": 500,
    "xaxis": { "title": { "text": "X axis" } },
    "yaxis": { "title": { "text": "Value" } },
    "showlegend": true
  }
}
`;var _e=[{name:"Bar",jsonc:ee},{name:"Line",jsonc:te},{name:"Scatter",jsonc:ne},{name:"Pie",jsonc:re},{name:"Heatmap",jsonc:ie},{name:"Histogram",jsonc:oe},{name:"Area",jsonc:se}],M=class{constructor(n){this.context=n}async resolveCustomTextEditor(n,i,t){let r=i.webview,s=p.Uri.joinPath(this.context.extensionUri,"dist","webview");r.options={enableScripts:!0,localResourceRoots:[s]},r.html=this.getHtmlForWebview(r);let l=!1,d=n.getText().trim(),g=this.getSaveFormat(n.uri),b=d===""?"bare-jsonc":H(d),w,m;b==="full-html"||b==="legacy-svg"?(w=D(d)??"",m=!1):b==="bare-jsonc"?(w=d===""?"":d,m=d!==""):(w="",m=!1);let x={type:"init",jsonc:w,isHydration:m,saveFormat:g,templates:_e},E=p.workspace.onDidChangeTextDocument(u=>{if(u.document.uri.toString()!==n.uri.toString()||u.contentChanges.length===0)return;if(l){l=!1;return}let k=n.getText().trim(),T=H(k),o;if(T==="full-html"||T==="legacy-svg")o=D(k)??"";else if(T==="bare-jsonc")o=k;else return;let v={type:"externalEdit",jsonc:o};r.postMessage(v)}),S=r.onDidReceiveMessage(async u=>{switch(u.type){case"ready":x&&(r.postMessage(x),x=null);break;case"saveDocument":l=!0,await this.applyEdit(n,u.jsonc,u.renderedHtml,u.svgText);break;case"hydrationComplete":l=!0,await this.applyEdit(n,u.jsonc,u.renderedHtml,u.svgText),p.window.showInformationMessage(`orz-plot: Hydrated bare JSON into a complete ${this.getSaveTargetLabel(n.uri)} file.`);break;case"exportSvg":await this.exportSvg(n,u.jsonc,u.svgText);break;case"exportHtml":await this.exportHtml(n,u.jsonc,u.renderedHtml);break;case"error":p.window.showErrorMessage(`orz-plot: ${u.message}`);break}});i.onDidDispose(()=>{E.dispose(),S.dispose()})}async applyEdit(n,i,t,r){let s=this.getSaveFormat(n.uri)==="svg"?V(i,r):W(i,t),l=new p.WorkspaceEdit;l.replace(n.uri,new p.Range(0,0,n.lineCount,0),s),await p.workspace.applyEdit(l),await n.save()}async exportSvg(n,i,t){let r=await p.window.showSaveDialog({defaultUri:this.getExportUri(n.uri,"svg"),filters:{"SVG image":["svg"]},saveLabel:"Export SVG"});if(!r)return;let s=V(i,t);await p.workspace.fs.writeFile(r,new TextEncoder().encode(s)),p.window.showInformationMessage(`orz-plot: Exported SVG to ${r.fsPath}`)}async exportHtml(n,i,t){let r=await p.window.showSaveDialog({defaultUri:this.getExportUri(n.uri,"html"),filters:{"HTML document":["html"]},saveLabel:"Export HTML"});if(!r)return;let s=W(i,t);await p.workspace.fs.writeFile(r,new TextEncoder().encode(s)),p.window.showInformationMessage(`orz-plot: Exported HTML to ${r.fsPath}`)}getExportUri(n,i){let t=n.fsPath,r=t.endsWith(".plot.html")?t.replace(/\.plot\.html$/i,`.plot.${i}`):t.endsWith(".plot.svg")?t.replace(/\.plot\.svg$/i,`.plot.${i}`):t.replace(/\.[^.]+$/i,`.${i}`);return p.Uri.file(r)}getSaveFormat(n){return n.fsPath.toLowerCase().endsWith(".plot.svg")?"svg":"html"}getSaveTargetLabel(n){return this.getSaveFormat(n)==="svg"?".plot.svg":".plot.html"}getHtmlForWebview(n){let i=Re(),t=n.cspSource,r=p.Uri.joinPath(this.context.extensionUri,"dist","webview"),s=n.asWebviewUri(p.Uri.joinPath(r,"index.js")),l=n.asWebviewUri(p.Uri.joinPath(r,"index.css")),d=n.asWebviewUri(p.Uri.joinPath(r,"editor.worker.js")),g=n.asWebviewUri(p.Uri.joinPath(r,"json.worker.js")),b=n.asWebviewUri(p.Uri.joinPath(r,"mathjax","tex-svg.js"));return`<!DOCTYPE html>
<html lang="en" data-vscode-theme-kind="">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="
    default-src 'none';
    script-src ${t} 'nonce-${i}';
    style-src ${t} 'unsafe-inline';
    font-src ${t};
    img-src ${t} data:;
    connect-src ${t};
    worker-src ${t} blob:;
  ">
  <title>Plot Chart Editor</title>
  <link rel="stylesheet" href="${l}">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; }
    #root { --editor-width: 50%; display: flex; width: 100%; height: 100%; }
    #editor-pane {
      flex: 0 0 var(--editor-width);
      min-width: 220px;
      height: 100%;
      border-right: 1px solid var(--vscode-editorWidget-border, #454545);
    }
    #splitter {
      flex: 0 0 6px;
      cursor: col-resize;
      background: var(--vscode-editorWidget-border, #454545);
      opacity: 0.45;
      transition: opacity 120ms ease;
    }
    #splitter:hover { opacity: 1; }
    #preview-pane { flex: 1; min-width: 260px; height: 100%; overflow: auto; display: flex; flex-direction: column; }
    #action-bar {
      display: flex; gap: 8px; align-items: center; padding: 8px;
      border-bottom: 1px solid var(--vscode-editorWidget-border, #454545);
      background: var(--vscode-sideBar-background);
    }
    .action-btn {
      border: 1px solid var(--vscode-button-border, transparent);
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
      padding: 4px 10px; border-radius: 4px; cursor: pointer;
      font-family: var(--vscode-font-family); font-size: 12px;
    }
    .action-btn:hover { background: var(--vscode-button-secondaryHoverBackground); }
    .zoom-select {
      border: 1px solid var(--vscode-button-border, transparent);
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
      padding: 4px 6px; border-radius: 4px; cursor: pointer;
      font-family: var(--vscode-font-family); font-size: 12px;
    }
    .zoom-label { font-size: 12px; color: var(--vscode-descriptionForeground); font-family: var(--vscode-font-family); }
    #plot-container { flex: 1; overflow: auto; }
    #status-bar { font-size: 12px; padding: 4px 8px; color: var(--vscode-descriptionForeground); font-family: var(--vscode-font-family); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #status-bar.error { color: var(--vscode-errorForeground); }
    #template-gallery { padding: 16px; font-family: var(--vscode-font-family); }
    #template-gallery h2 { font-size: 14px; margin-bottom: 12px; color: var(--vscode-foreground); }
    .template-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 8px; }
    .template-btn {
      padding: 10px 8px; border: 1px solid var(--vscode-button-border, transparent);
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
      cursor: pointer; border-radius: 4px; font-size: 12px;
      font-family: var(--vscode-font-family);
    }
    .template-btn:hover { background: var(--vscode-button-secondaryHoverBackground); }
  </style>
</head>
<body>
  <div id="root">
    <div id="editor-pane"></div>
    <div id="splitter" aria-hidden="true"></div>
    <div id="preview-pane">
      <div id="action-bar">
        <button id="save-btn" class="action-btn">Save source file</button>
        <button id="export-btn" class="action-btn">Export</button>
        <span style="flex:1"></span>
        <label for="zoom-select" class="zoom-label">Zoom</label>
        <select id="zoom-select" class="zoom-select">
          <option value="25">25%</option>
          <option value="50">50%</option>
          <option value="75">75%</option>
          <option value="100" selected>100%</option>
          <option value="125">125%</option>
          <option value="150">150%</option>
          <option value="200">200%</option>
        </select>
      </div>
      <div id="plot-container"></div>
      <div id="status-bar"></div>
    </div>
  </div>

  <script nonce="${i}">
    // Pass worker URIs to the webview bundle (avoids inline JS for env setup)
    window.__orzPlot = {
      monacoEditorWorkerUri: ${JSON.stringify(d.toString())},
      monacoJsonWorkerUri: ${JSON.stringify(g.toString())},
    };
    // MathJax config must be set before the MathJax bundle executes
    window.MathJax = {
      tex: {
        inlineMath: [['$', '$']],
        displayMath: [['$$', '$$']],
        packages: { '[+]': ['mhchem'] }
      },
      loader: { load: ['[tex]/mhchem'] },
      svg: { fontCache: 'none' },
      startup: { typeset: false }
    };
  </script>
  <script nonce="${i}" src="${b}"></script>
  <script nonce="${i}" src="${s}"></script>
</body>
</html>`}};function Re(){let e="",n="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";for(let i=0;i<32;i++)e+=n.charAt(Math.floor(Math.random()*n.length));return e}function Je(e){e.subscriptions.push(le.window.registerCustomEditorProvider("orzPlot.chartEditor",new M(e),{webviewOptions:{retainContextWhenHidden:!0},supportsMultipleEditorsPerDocument:!1}))}function Ge(){}0&&(module.exports={activate,deactivate});
