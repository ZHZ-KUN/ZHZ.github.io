// ====================
// 1. 数据和配置
// ====================

// const questions = [
//     {
//         title: "JavaScript 文件的扩展名是什么？",
//         a: ".js",
//         b: ".css",
//         correct: "A",
//         explanation: "JavaScript 文件通常使用 .js 扩展名。"
//     },
//     {
//         title: "数组的第一个下标是什么？",
//         a: "1",
//         b: "0",
//         correct: "B",
//         explanation: "JavaScript 数组的下标从 0 开始。"
//     },
//     {
//         title: "严格相等运算符是什么？",
//         a: "==",
//         b: "===",
//         correct: "B",
//         explanation: "=== 会同时比较值和数据类型。"
//     },
//     {
//         title: "点击按钮时常用哪个事件？",
//         a: "click",
//         b: "submit",
//         correct: "A",
//         explanation: "click 表示点击事件。"
//     },
//     {
//         title: "哪个方法可以查找网页元素？",
//         a: "querySelector",
//         b: "push",
//         correct: "A",
//         explanation: "querySelector 可以按照选择器查找网页元素。"
//     }
// ];

let questions=[];
let progressKey = "";
let recordKey = "";
let state = null;
async function loadQuestions() {

  const response = await fetch("./questions.json");
  if (!response.ok){
    throw new Error(`加载失败，状态码是 ${response.status}`);
  }

  const data = await response.json();

  if (!Array.isArray(data)){
    throw new Error("题库格式必须是数组");
  }
  return data;
  
}

async function startQuiz() {
  showLoading();
  try {
    const loadedQuestions = await loadQuestions();

    if (loadedQuestions.length == 0){
      showEmpty()
      return;
    }

    questions=loadedQuestions;

    progressKey = `quizProgress_v2_${questions .length}`;
    recordKey = `quizRecord_${questions .length}`;

    state=loadProgress();
    statusText.textContent = "";

    showQuestion();
  } catch(error){
    showError(error);
  }
  
}


// ====================
// 2. 获取网页元素
// ====================


// 2. 网页元素。变量名可以变，# 后面的 id 要和 HTML 保持一致。
const form = document.querySelector("#quiz");
const progressText = document.querySelector("#progress");
const questionBox = document.querySelector("#questionBox");
const questionTitle = document.querySelector("#title");
const optionA = document.querySelector("#optionA");
const optionB = document.querySelector("#optionB");
const feedback = document.querySelector("#feedback");
const submitButton = document.querySelector("#submit");
const nextButton = document.querySelector("#next");
const restartButton = document.querySelector("#restart");
const clearRecordButton = document.querySelector("#clearRecord");

const statusText = document.querySelector("#status");
const retryButton = document.querySelector("#retry");

// ====================
// 3. 状态和业务规则
// ====================

function createNewQuiz(){
  return {
    currentIndex:0,
    score:0,
    submittedChoice:null,
    finished:false,
  };
}

function isCorrect(choice,correctAnswer){
  return choice===correctAnswer;
}

// ====================
// 4. 数据存储
// ====================

function readData(key){
  const text = localStorage.getItem(key);
  if (text === null) return null;

  try {
    return JSON.parse(text);
  } catch{
    return null;
  }
}

function loadProgress(){
  const saved=readData(progressKey);
  if (!saved || !questions[saved.currentIndex]){
    return createNewQuiz();
  }
  return saved;
}

function saveProgress(){
  localStorage.setItem(
    progressKey,
    JSON.stringify(state)
  );
}

function loadRecord(){
  const saved=readData(recordKey);

  if (saved){
    return saved;
  }

  return {
    bestScore:0,
    attempts:0,
    questionCount:questions.length
  };
}

function saveRecord(finalScore){
  const record=loadRecord();

  record.attempts+=1;

  if (finalScore>record.bestScore){
    record.bestScore=finalScore;
  }

  localStorage.setItem(recordKey,JSON.stringify(record));
  return record;
}



// ====================
// 5. 页面显示
// ====================

function showLoading(){
  statusText.textContent = "正在加载题库，请稍后";
  questionBox.hidden = true;
  submitButton.hidden = true;
  nextButton.hidden = true;
  restartButton.hidden = true;
  retryButton.hidden = true;
}

function showEmpty(){
  statusText.textContent = "当前没有题目，请稍后重试";

  questionBox.hidden = true;
  submitButton.hidden = true;
  nextButton.hidden = true;
  restartButton.hidden = true;
  retryButton.hidden = false;
}

function showError(error) {
  statusText.textContent = "题库加载失败，请检查服务器和文件路径";

  questionBox.hidden = true;
  submitButton.hidden = true;
  nextButton.hidden = true;
  restartButton.hidden = true;
  retryButton.hidden = false;

  console.error(error);
}

function showQuestion(){
  const question=questions[state.currentIndex];
  const hasAnswered = state.submittedChoice !== null;
  const isLastQuestion = state.currentIndex === questions.length -1;
  progressText.textContent= `第 ${state.currentIndex + 1} / ${questions.length} 题`;

  questionTitle.textContent=question.title;
  optionA.textContent=question.a;
  optionB.textContent=question.b;

  form.reset();
  feedback.textContent="";
  if (hasAnswered){
    form.elements.choice.value = state.submittedChoice;
    if (isCorrect(state.submittedChoice, question.correct)) {
      feedback.textContent = "回答正确！";
    } else {
      feedback.textContent = "回答错误。" + question.explanation;
    }
  }

  questionBox.hidden = false;
  questionBox.disabled = hasAnswered;
  submitButton.hidden = false;
  submitButton.disabled = hasAnswered;
  nextButton.hidden = !hasAnswered;
  if (isLastQuestion) {
    nextButton.textContent = "查看结果";
  } else {
    nextButton.textContent = "下一题";
  }
  restartButton.hidden = true;
}


function showResult(finalScore,record){
  questionBox.hidden=true;
  submitButton.hidden=true;
  nextButton.hidden=true;
  restartButton.hidden=false;

  progressText.textContent="答题完成";
  feedback.textContent =
    `本次得分 ${finalScore} / ${questions.length} ` +
    `最高分 ${record.bestScore} 尝试次数 ${record.attempts}`;
  
}


// ====================
// 6. 用户操作
// ====================

function handleSubmit(event){
  event.preventDefault();
  if (!state){
    return;
  }
  if (state.finished || state.submittedChoice !== null) return;
  const selected=form.querySelector('input[name="choice"]:checked');
  if (!selected){
    feedback.textContent="请选择答案";
    return;
  }

  const question=questions[state.currentIndex];
  state.submittedChoice = selected.value;
  if (isCorrect(selected.value,question.correct)){
    state.score+=1;
  }
  saveProgress();
  showQuestion();
}

function handleNext(){
  if (!state){
    return;
  }
  if (state.finished || state.submittedChoice === null) return;

  if (state.currentIndex === questions.length - 1) {
    finishQuiz();
    return;
  }

  state.currentIndex += 1;
  state.submittedChoice = null;
  saveProgress();
  showQuestion();
}

function handleRestart(){
  localStorage.removeItem(progressKey);
  state=createNewQuiz();
  showQuestion();
}

function handleClearRecord(){
  if (!confirm("确定要清空这套题的历史成绩吗？")) return;
  localStorage.removeItem(recordKey);
  
  if (state.finished){
    showResult(state.score,loadRecord());
  }
  alert("历史成绩已清空");
}

function finishQuiz(){
  if (state.finished) return;
  state.finished=true;
  const record=saveRecord(state.score);
  localStorage.removeItem(progressKey);
  showResult(state.score,record);

}

// ====================
// 7. 启动界面
// ====================

form.addEventListener("submit",handleSubmit);

nextButton.addEventListener("click",handleNext);

restartButton.addEventListener("click",handleRestart);

clearRecordButton.addEventListener("click",handleClearRecord);

retryButton.addEventListener("ckicl",function(){
  startQuiz();
});

startQuiz();