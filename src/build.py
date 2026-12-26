# src 폴더의 조각들을 합쳐 index.html을 만듦 (three.js 부분은 기존 index.html에서 그대로 가져옴)
import re,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text(encoding='utf-8')
src=root/'src'
css=(src/'style.css').read_text(encoding='utf-8')
body=(src/'body.html').read_text(encoding='utf-8')
import base64
body=body.replace('__TITLE_IMG__','data:image/webp;base64,'+base64.b64encode((src/'title.webp').read_bytes()).decode())  # 제미나이 제목 글씨
js=''.join((src/f).read_text(encoding='utf-8') for f in ['1_core.js','2_world.js','3_player.js','4_life.js'])
a=html.index('<style>')+len('<style>');b=html.index('</style>')
html=html[:a]+'\n'+css+html[b:]
a=html.index('<body>')+len('<body>');b=html.index('<script type="module">')
html=html[:a]+'\n'+body+html[b:]
a=html.index('<script type="module">')+len('<script type="module">');b=html.index('</script>',a)  # 뒤에 있는 처음으로 버튼 태그는 남김
html=html[:a]+'\n'+js+html[b:]
(root/'index.html').write_text(html,encoding='utf-8')
print('built',len(html))
