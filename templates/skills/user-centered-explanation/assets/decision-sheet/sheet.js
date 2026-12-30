// 결정 한 장의 내용. 틀(index.html)은 그대로 두고 이 파일만 바꾼다. 아래는 예시다.
// 올린 뒤 내용을 고치면 고르던 답은 비워지고, 아직 보내지 않은 답은 페이지에 글로 보인다
// lang  화면의 언어. "ko" · "en" 은 단추 글까지 들어 있다. 다른 언어면 ui 에 단추 글을 옮겨 적는다(이름은 index.html 의 EN)
// sections[].blocks[].type — 결정에 필요한 배경. 없으면 sections:[] 로 둔다
//   compare  before / after 에 title · text · items · img(+alt) · quote · cmds. labels:["지금","바꾸면"] 로 이름을, eq:true 로 두 쪽을 같은 무게로
//   nums [[숫자, 설명, 강조]] · rows [[왼쪽, 오른쪽]] · steps [[이름, 설명, 표시]] + cols · table head + items
//   모든 블록에 text(앞에 붙는 한 줄) · more(접었을 때의 제목)를 줄 수 있다
// questions[]  title · why · before/after/labels/eq(선택) · options[{label,desc,rec,tag}] · ifnot(답이 없을 때)
//   추천은 rec:true. 의견이 갈리면 rec 없이 tag 로 누구 의견인지 적는다
//   직접 보고 맞는지 확인받는 질문에는 rec 를 붙이지 않는다. "추천대로 고르기"를 눌러도 비어 있어야 보고 고른다
// 글에는 `코드` · **굵게** · [이름](주소) 만 쓸 수 있다. 주소는 https:// 나 이 폴더의 파일이다(함께 올린다)
//   올린 페이지에서 폴더의 파일은 같은 자리에 열릴 수 있다. 보고 뒤로 돌아오라고 적어 둔다. 고른 답은 남는다(저장 기능을 켰을 때)
// 그림은 이 폴더에 두고 함께 올린다
// 그림을 바꾸면 파일 이름도 바꾼다. 이름이 같으면 고르던 답이 비워지지 않는다
window.SHEET={
 lang:"ko",
 title:"주문 목록을 이렇게 바꾸겠습니다",
 lead:"늦어진 주문이 첫눈에 보이게 고친 시안입니다. 아래 한 가지를 골라 보내 주세요.",
 sections:[
  {title:"무엇이 달라지나",blocks:[
   {type:"compare",before:{text:"모든 주문이 같은 모양으로 날짜순으로 나옵니다"},after:{text:"늦어진 주문이 맨 위에 따로 모입니다"}}]}],
 questions:[
  {title:"늦어진 주문을 맨 위에 모을까요?",why:"담당자가 가장 먼저 확인하는 것이 늦어진 주문입니다.",
   options:[{label:"맨 위에 모은다",rec:true,desc:"먼저 처리할 것이 바로 보입니다. 날짜순으로 훑을 때는 한 번 더 눌러야 합니다."},{label:"지금처럼 날짜순으로 둔다"}],
   ifnot:"목록은 그대로 두고 다른 일을 합니다."}]
};
