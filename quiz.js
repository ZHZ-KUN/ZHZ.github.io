
function iscorrect(choice,correct){
  return choice===correct;
}

function saveProgress(){
  let progress = {
    currentIndex: currentIndex,
    score: score
  };

  localStorage.setItem(
    "quizProgress",
    JSON.stringify(progress)
  );
}

function loadProgress(){
  let saved=localStorage.getItem("quizProgress");
  if (saved){
    let progress = JSON.parse(saved);

    currentIndex = progress.currentIndex;
    score = progress.score;
  }
}
const questions = [
    {
        title: "JavaScript 文件的扩展名是什么？",
        a: ".js",
        b: ".css",
        correct: "A",
        explanation: "JavaScript 文件通常使用 .js 扩展名。"
    },
    {
        title: "数组的第一个下标是什么？",
        a: "1",
        b: "0",
        correct: "B",
        explanation: "JavaScript 数组的下标从 0 开始。"
    },
    {
        title: "严格相等运算符是什么？",
        a: "==",
        b: "===",
        correct: "B",
        explanation: "=== 会同时比较值和数据类型。"
    },
    {
        title: "点击按钮时常用哪个事件？",
        a: "click",
        b: "submit",
        correct: "A",
        explanation: "click 表示点击事件。"
    },
    {
        title: "哪个方法可以查找网页元素？",
        a: "querySelector",
        b: "push",
        correct: "A",
        explanation: "querySelector 可以按照选择器查找网页元素。"
    }
];
  
let currentIndex=0;
let score=0;

const form = document.querySelector("#quiz");
const title=document.querySelector("#title")
const optionA = document.querySelector("#optionA");
const optionB = document.querySelector("#optionB");
const feedback = document.querySelector("#feedback");
const progress = document.querySelector("#progress");

const submitButton = document.querySelector("#submit");
const nextButton=document.querySelector("#next");
const restartButton=document.querySelector("#restart");
const questionBox = document.querySelector("#questionBox");
const clearRecord=document.querySelector("#clearRecord");

const key=`quizRecord_${questions.length}`;

function loadRecord(){
  const saved=localStorage.getItem(key);

  if (saved){
    return JSON.parse(saved);
  }

  return {
    bestScore:0,
    attempts:0,
    questionCount:questions.length
  };
}

function saveRecord(score){
  const record=loadRecord();

  record.attempts+=1;

  if (score>record.bestScore){
    record.bestScore=score;
  }

  localStorage.setItem(key,JSON.stringify(record));
}

function showQuestion(){
  const question=questions[currentIndex];
  progress.textContent= "第 "+ (currentIndex+1) + " / " + questions.length + " 题";

  title.textContent=question.title;
  optionA.textContent=question.a;
  optionB.textContent=question.b;

  form.reset();
  feedback.textContent="";
  questionBox.hidden = false;
  submitButton.hidden = false;
  submitButton.disabled = false;
  nextButton.hidden = true;
  questionBox.disabled = false;

}

form.addEventListener("submit",function(event){
  event.preventDefault();
  const selected=form.querySelector('input[name="choice"]:checked');
  if (!selected){
    feedback.textContent="请选择答案";
    return;
  }

  const question=questions[currentIndex];
  if (iscorrect(selected.value,question.correct)){
    score+=1;
    feedback.textContent="回答正确！";
  }
  else{
    feedback.textContent="回答错误。" + question.explanation;
  }
  saveProgress();

  submitButton.disabled=true;
  nextButton.hidden=false;
  questionBox.disabled = true;
  if (currentIndex==questions.length-1){
    nextButton.textContent="查看结果";
  }
  else{
    nextButton.textContent="下一题";
  }
  
});

nextButton.addEventListener("click",function(){

  currentIndex+=1;
  
  if (currentIndex < questions.length){
    saveProgress();
    showQuestion();
  }
  else{
    localStorage.removeItem("quizProgress");
    showResult();
  }
});

function showResult(){
  questionBox.hidden=true;
  submitButton.hidden=true;
  nextButton.hidden=true;

  saveRecord(score);
  const record=loadRecord();

  progress.textContent="答题完成";
  feedback.textContent="你的最终得分是："+ score + " / " +questions.length +" ; "+"最高分数是：" + record.bestScore + " ; " + "尝试次数：" + record.attempts;
  restartButton.hidden=false;
}

restartButton.addEventListener("click",function(){
  localStorage.removeItem("quizProgress");
  currentIndex=0;
  score=0;
  restartButton.hidden=true;
  showQuestion();
});

clearRecord.addEventListener("click",function(){
  if(confirm("确定要清空历史成绩吗？")){
    localStorage.removeItem("quizRecord_5");
    alert("历史成绩已清空");
    location.reload();
  }
});

loadProgress();
showQuestion();

