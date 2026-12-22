# DOLL STUDIO 전수 테스트 & 샘플 스크린샷 리포트

- **대상 서비스**: DOLL STUDIO (`https://dollstudio.vercel.app`)
- **검증 커밋**: `4cbf27d` (`origin/main`)
- **검증 일시**: 2026-12-22
- **검증 결과**: **전 항목 통과 (콘솔 JS 에러 0건)**

---

## 1. 전수 테스트 발견 이슈 및 수정 내역

| # | 항목 | 문제 현상 | 수정 내용 | 결과 |
|---|------|----------|----------|------|
| 1 | 랜덤 코디 / 의상 테마 | VRoid 모델 위에 도형 원뿔 드레스가 덮어씌워짐 | VRoid 실제 3D 상의·하의·신발 재질에 시즌 컬러 팔레트 적용 | PASS |
| 2 | 벨벳 질감 (`산타 레드 코디`) | `refreshMaterialUniforms` TypeError로 옷 렌더링 소실 | 언릿 VRM `MeshBasicMaterial`에 `bumpMap` 미주입 처리 | PASS |
| 3 | 모자 / 머리장식 핏 | 산타 모자·티아라·리본이 머리 위에 붕 뜸 | VRM 헤드 본 앵커 높이·크기 보정 (`y=0.042`, `scale=0.95`) | PASS |
| 4 | 표정 (`윙크/미소/놀람/도도`) | VRM 표정 버튼 클릭 시 눈/입 변화 없음 | VRM `blendShapeMaster.blendShapeGroups` 인덱스 직접 매핑 + 자동 깜빡임 | PASS |
| 5 | 포즈 & 핸드 소품 | 손 흔들기·하트 포즈 팔꿈치 직선, 매직완드 수직 관통 | VRM 0.x 팔꿈치 회전축 보정 및 오른손 소품 각도 조정 | PASS |

---

## 2. 샘플 A 기능별 적용 스크린샷 (1~8)

### 2-1. 기본 상태 (샘플 A · 오리지널 기본 · 런웨이 A포즈)
![샘플 A 기본 상태](./images/01_sample_a_default.png)

### 2-2. 산타 레드 코디 (벨벳 + 산타 모자 + 선물상자)
![산타 레드 코디](./images/02_santa_red_velvet.png)

### 2-3. 로열 미드나잇 (실크 + 티아라 + 매직완드)
![로열 미드나잇](./images/03_royal_midnight_tiara_wand.png)

### 2-4. 사쿠라 파스텔 + 로즈 핑크 헤어 염색
![사쿠라 파스텔 + 로즈 핑크 헤어](./images/04_sakura_pastel_rose_hair.png)

### 2-5. 얼굴 클로즈업 + 윙크 표정 (VRM 블렌드쉐입)
![얼굴 클로즈업 윙크 표정](./images/05_face_wink_expression.png)

### 2-6. 포즈 — 손 흔들기
![손 흔들기 포즈](./images/06_pose_wave.png)

### 2-7. 포즈 — 하트 포즈 + 골든 아워 조명
![하트 포즈 + 골든 아워 조명](./images/07_pose_heart_golden.png)

### 2-8. 랜덤 코디 (3회 연속 클릭 검증)
![랜덤 코디 결과](./images/08_random_coordi.png)

---

## 3. 추가 기본 VRoid 샘플 캐릭터 (9~10)

### 3-1. 기본 샘플 B · 스트릿 (`mannequin_b.vrm`)
![샘플 B 스트릿](./images/09_sample_b_street.png)

### 3-2. 기본 샘플 C · 캐주얼 (`mannequin_c.vrm`)
![샘플 C 캐주얼](./images/10_sample_c_casual.png)
