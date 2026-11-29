# WITH US FINAL
Vercel에 배포하는 HTML + Node 서버 API 초기 구현입니다.
1. 비공개 Google 스프레드시트를 생성하고 Users, Records 탭을 만듭니다. Users 첫 행: id,name,salt,hash,attempts,lockedUntil,createdAt. Records 첫 행: userId,data,updatedAt.
2. Google Cloud에서 Sheets API를 활성화하고 서비스 계정을 생성합니다. 해당 계정 이메일에 시트 편집 권한을 부여합니다. 시트를 공개하지 마세요.
3. GitHub 저장소에 프로젝트 파일을 올리고 Vercel에서 Import 합니다. 서버 API 파일은 `api/app.js` 경로에 있어야 `/api/app` 주소로 연결됩니다. Framework Preset은 Other, Install Command는 npm install, 출력 디렉터리는 기본값으로 설정합니다.
4. Vercel 환경 변수: GOOGLE_CREDENTIALS (서비스 계정 JSON 전체), SHEET_ID (시트 URL의 ID), SESSION_SECRET (충분히 긴 무작위 비밀값), OPENAI_API_KEY (AI/음성 사용 시), AI_MODEL (선택). 재배포합니다.
5. 회원가입 후 저장, 새로고침, 다른 계정 분리를 테스트하세요.
주의: 4자리 PIN은 개인 테스트용입니다. 공개 서비스에는 강한 인증, 서버 전체 요청 제한, 동시성 제어가 필요합니다. 현재 기록은 사용자별 JSON 한 셀에 저장되어 45,000자 제한이 있으며 장기 사용 전 문항별 행 구조로 변경해야 합니다. 음성 파일은 2.5MB 제한입니다. AI 호출 비용이 발생할 수 있습니다. 외부 API 및 실제 배포는 검증하지 않았습니다. 분석 결과는 텍스트 형태이며 그래프, 자동 단어 추출, 버전 비교, 녹음 일시정지, 복습 색상, 자동 저장 타이머는 미구현입니다.
