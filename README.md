# WITH US FINAL V2
1. 기존 6개 시트와 헤더 유지. 공유 제한됨.
2. Apps Script에서 Server.gs 추가, 기존 setupSheets 유지. 프로젝트 설정 > 스크립트 속성에 SHEET_ID(시트 URL의 /d/와 /edit 사이), GAS_SECRET(32자 이상 무작위 비밀값) 추가.
3. 배포 > 새 배포 > 웹 앱 > 실행 사용자 나 > 액세스 모든 사용자(익명 포함). 권한 승인 후 /exec URL 복사. 조직 정책상 불가능하면 관리자 확인. 코드 수정 후 새 버전 배포.
4. GitHub 새 저장소에 index.html, package.json, api/app.js 업로드. Server.gs는 Apps Script에만 넣어도 됨. 비밀값 업로드 금지.
5. Vercel에서 저장소 Import, Framework Other, Root 프로젝트 루트, 기본 빌드 설정. 환경 변수 GAS_URL(웹 앱 exec URL), GAS_SECRET(스크립트 속성과 동일) 설정 후 Deploy.
6. 테스트용 이름으로 가입, 로그인, 답안 저장, 새로고침, 다른 계정 분리 확인. 실제 개인정보 입력 전 검증.
## 제한
유료 API 없음. 실시간 브라우저 음성 인식은 외부 서비스 이용 가능, 파일 자동 변환 없음. 규칙 분석은 표현/태그 감지이며 실제 논리 평가 아님. ChatGPT 프롬프트 복사 및 결과 수동 저장. 단어장 수동 추가. 전체 기록 스냅샷 저장이므로 동시 기기 편집은 피할 것. 4자리 PIN은 낮은 보안성으로 개인 테스트용; 공개 운영 전 강한 인증 필요. 기존 계정 해시와 호환되지 않음. GAS 할당량 및 실행시간 제한 적용. 실제 배포 미검증.
