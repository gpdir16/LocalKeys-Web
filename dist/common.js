// 언어 감지 및 알림창 표시 로직
function detectLanguageAndShowAlert() {
    // 브라우저 언어 감지
    const browserLang = navigator.language || navigator.userLanguage;
    const preferredLang = browserLang.toLowerCase();

    // 현재 페이지 언어 확인
    const currentLang = document.documentElement.lang; // 'en' 또는 'ko'

    // 다른 언어 선호 여부 확인
    const isOtherLangPreferred =
        currentLang === "en"
            ? preferredLang.startsWith("ko") // 영문 페이지에서 한국어 선호
            : !preferredLang.startsWith("ko"); // 한국어 페이지에서 영어 선호

    console.log(`언어 감지: 현재=${currentLang}, 선호=${preferredLang}, 다른언어선호=${isOtherLangPreferred}`);

    // 다른 언어 선호하면 바로 표시
    if (isOtherLangPreferred) {
        const languageAlert = document.getElementById("languageAlert");
        if (languageAlert) {
            console.log("언어 알림 표시");
            setTimeout(() => {
                languageAlert.classList.add("show");
            }, 0); // 1초 후 표시
        }
    }
}

// 페이지 로드 시 초기화
document.addEventListener("DOMContentLoaded", function () {
    // 언어 감지 실행
    detectLanguageAndShowAlert();
});
