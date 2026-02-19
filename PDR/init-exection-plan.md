# Execution Plan: PDF 페이지 분할 서비스

## 개요

이 문서는 PRD를 기반으로 한 단계별 실행 계획입니다. 각 단계는 독립적으로 테스트 가능하며, 그 자체로 완전한 기능을 제공합니다.

---

## Phase 1: 프로젝트 초기 설정 및 환경 구성

### 목표
Next.js 프로젝트를 생성하고 필요한 의존성을 설치하며, 기본 개발 환경을 구성합니다.

### 작업 내용

#### 1.1 Next.js 프로젝트 생성
- **명령어**: `npx create-next-app@latest pdf-splitter --typescript --tailwind --app --no-src-dir`
- **설정 옵션**:
  - TypeScript: Yes
  - ESLint: Yes
  - Tailwind CSS: Yes
  - App Router: Yes
  - src 디렉토리: No (루트에 구성)

#### 1.2 필수 패키지 설치
```bash
npm install pdf-lib
npm install @radix-ui/react-slot
npm install class-variance-authority
npm install clsx tailwind-merge
npm install lucide-react
```

#### 1.3 Shadcn/ui 초기화
- **명령어**: `npx shadcn@latest init`
- **설정**:
  - Style: Default
  - Base color: Slate
  - CSS variables: Yes

#### 1.4 필요한 Shadcn 컴포넌트 설치
```bash
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add progress
npx shadcn@latest add alert
npx shadcn@latest add toast
```

#### 1.5 프로젝트 구조 생성
```
pdf-splitter/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── ui/          # Shadcn 컴포넌트
│   ├── pdf-upload.tsx
│   ├── pdf-download.tsx
│   └── pdf-processor.tsx
├── lib/
│   ├── utils.ts     # cn 유틸리티
│   └── pdf-utils.ts # PDF 처리 유틸리티
├── types/
│   └── index.ts    # TypeScript 타입 정의
└── package.json
```

### 완료 기준
- [x] Next.js 프로젝트가 정상적으로 실행됨 (`npm run dev`)
- [x] 모든 패키지가 설치되고 빌드 에러가 없음
- [x] Shadcn 컴포넌트가 정상적으로 import됨
- [x] 프로젝트 구조가 위와 같이 생성됨

### 테스트 방법
```bash
npm run dev
# 브라우저에서 http://localhost:3000 접속하여 기본 페이지 확인
```

---

## Phase 2: 기본 레이아웃 및 UI 컴포넌트 구성

### 목표
애플리케이션의 기본 레이아웃과 재사용 가능한 UI 컴포넌트를 구성합니다.

### 작업 내용

#### 2.1 전역 스타일 설정
- **파일**: `app/globals.css`
- **작업**: Tailwind CSS 기본 설정 및 커스텀 스타일 추가
- **내용**: 다크모드 지원, 커스텀 색상 변수 정의

#### 2.2 루트 레이아웃 구성
- **파일**: `app/layout.tsx`
- **작업**: 
  - 메타데이터 설정
  - 폰트 설정 (Inter 또는 기본 폰트)
  - 기본 HTML 구조

#### 2.3 메인 페이지 기본 구조
- **파일**: `app/page.tsx`
- **작업**: 
  - 컨테이너 레이아웃 구성
  - 헤더/타이틀 영역
  - 메인 컨텐츠 영역 (업로드/다운로드 화면 전환용)

#### 2.4 TypeScript 타입 정의
- **파일**: `types/index.ts`
- **작업**: 
  ```typescript
  export type AppState = 'upload' | 'processing' | 'download' | 'error';
  
  export interface PDFFile {
    name: string;
    size: number;
    file: File;
  }
  export interface PDFPage {
    pageNumber: number;
    blob: Blob;
    fileName: string;
  }
  export interface PDFInfo {
    fileName: string;
    totalPages: number;
    pages: PDFPage[];
  }
  ```

#### 2.5 유틸리티 함수 생성
- **파일**: `lib/utils.ts`
- **작업**: `cn` 함수 구현 (Shadcn 기본 유틸리티)

### 완료 기준
- [x] 레이아웃이 정상적으로 렌더링됨
- [x] 반응형 디자인이 기본적으로 적용됨 (Tailwind 기본 반응형)
- [x] TypeScript 타입 정의가 완료됨
- [x] 빌드 에러가 없음

### 테스트 방법
- 브라우저에서 페이지 확인
- 개발자 도구에서 반응형 모드 테스트
- TypeScript 컴파일 확인 (`npm run build`)

---

## Phase 3: 파일 업로드 기능 구현

### 목표
사용자가 PDF 파일을 드래그앤드롭하거나 파일 선택 버튼으로 업로드할 수 있는 기능을 구현합니다.

### 작업 내용

#### 3.1 PDF 업로드 컴포넌트 생성
- **파일**: `components/pdf-upload.tsx`
- **기능**:
  - 드래그앤드롭 영역 (Card 컴포넌트 사용)
  - 파일 입력(input type="file")
  - 드래그 이벤트 핸들링 (dragenter, dragover, dragleave, drop)
  - 파일 선택 이벤트 핸들링

#### 3.2 파일 검증 로직
- **파일**: `lib/pdf-utils.ts` (일부)
- **기능**:
  - 파일 확장자 검증 (.pdf)
  - 파일 크기 검증 (100MB 제한)
  - MIME 타입 검증 (application/pdf)

#### 3.3 파일 읽기 유틸리티
- **파일**: `lib/pdf-utils.ts` (일부)
- **기능**:
  - FileReader API를 사용하여 File을 ArrayBuffer로 변환
  - Promise 기반 비동기 처리

#### 3.4 상태 관리
- **파일**: `app/page.tsx` 또는 별도 훅
- **기능**:
  - React useState로 업로드된 파일 상태 관리
  - 파일 업로드 성공 시 다음 단계로 전환

#### 3.5 UI 구현
- 드래그앤드롭 영역 스타일링
- 호버/드래그 상태 시각적 피드백
- 파일 선택 버튼 스타일링
- 안내 텍스트 표시

### 완료 기준
- [x] PDF 파일을 드래그앤드롭으로 업로드 가능
- [x] 파일 선택 버튼으로 업로드 가능
- [x] PDF가 아닌 파일 업로드 시 에러 메시지 표시
- [x] 파일 크기 초과 시 에러 메시지 표시
- [x] 드래그 상태 시각적 피드백 정상 작동

### 테스트 방법
1. **드래그앤드롭 테스트**:
   - PDF 파일을 브라우저로 드래그하여 업로드 영역에 드롭
   - 콘솔에서 파일 정보 확인

2. **파일 선택 테스트**:
   - 파일 선택 버튼 클릭
   - PDF 파일 선택
   - 콘솔에서 파일 정보 확인

3. **에러 케이스 테스트**:
   - 이미지 파일 업로드 시도 → 에러 메시지 확인
   - 100MB 이상 파일 업로드 시도 → 에러 메시지 확인

### 독립성
이 단계는 파일 업로드 기능만 구현하므로, PDF 분할 기능 없이도 완전히 테스트 가능합니다.

---

## Phase 4: PDF 파일 검증 및 읽기 기능

### 목표
업로드된 PDF 파일을 검증하고, pdf-lib을 사용하여 읽을 수 있는 형태로 변환합니다.

### 작업 내용

#### 4.1 PDF 검증 함수 구현
- **파일**: `lib/pdf-utils.ts`
- **함수**: `validatePDFFile(file: File): Promise<boolean>`
- **기능**:
  - 파일 확장자 확인
  - 파일 크기 확인
  - pdf-lib로 PDF 파싱 시도하여 유효성 검증

#### 4.2 PDF 읽기 함수 구현
- **파일**: `lib/pdf-utils.ts`
- **함수**: `readPDFFile(file: File): Promise<PDFDocument>`
- **기능**:
  - FileReader로 ArrayBuffer 읽기
  - pdf-lib의 `PDFDocument.load()` 사용
  - 에러 처리 및 사용자 친화적 메시지

#### 4.3 PDF 정보 추출 함수
- **파일**: `lib/pdf-utils.ts`
- **함수**: `getPDFInfo(pdfDoc: PDFDocument, fileName: string): PDFInfo`
- **기능**:
  - 총 페이지 수 추출
  - 파일명 저장
  - 기본 PDFInfo 객체 생성

#### 4.4 에러 처리
- PDF 파싱 실패 시 에러 메시지
- 손상된 PDF 파일 처리
- 지원하지 않는 PDF 형식 처리

### 완료 기준
- [x] 유효한 PDF 파일을 정상적으로 읽을 수 있음
- [x] PDF 페이지 수를 정확히 추출할 수 있음
- [x] 손상된 PDF 파일에 대한 에러 처리 정상 작동
- [x] 에러 메시지가 한국어로 표시됨

### 테스트 방법
1. **정상 케이스**:
   - 다양한 PDF 파일 업로드
   - 콘솔에서 페이지 수 확인

2. **에러 케이스**:
   - 손상된 PDF 파일 업로드
   - PDF가 아닌 파일 업로드
   - 각각 적절한 에러 메시지 확인

### 독립성
이 단계는 PDF 읽기 기능만 구현하므로, UI 없이도 단위 테스트로 검증 가능합니다.

---

## Phase 5: PDF 분할 로직 구현

### 목표
업로드된 PDF의 각 페이지를 독립적인 PDF 파일로 분할하는 핵심 로직을 구현합니다.

### 작업 내용

#### 5.1 PDF 분할 함수 구현
- **파일**: `lib/pdf-utils.ts`
- **함수**: `splitPDFPages(pdfDoc: PDFDocument, fileName: string): Promise<PDFPage[]>`
- **기능**:
  - 각 페이지를 순회하며 새 PDF 문서 생성
  - 원본 페이지를 새 문서에 복사
  - 각 페이지를 Blob으로 변환
  - PDFPage 배열 반환

#### 5.2 페이지 추출 로직
```typescript
// 의사코드
for (let i = 0; i < totalPages; i++) {
  const newPdf = await PDFDocument.create();
  const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
  newPdf.addPage(copiedPage);
  const pdfBytes = await newPdf.save();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  pages.push({ pageNumber: i + 1, blob, fileName: `${fileName}_page_${i + 1}.pdf` });
}
```

#### 5.3 파일명 생성 로직
- 원본 파일명에서 확장자 제거
- `_page_N` 형식으로 페이지 번호 추가
- 예: `document.pdf` → `document_page_1.pdf`

#### 5.4 메모리 관리
- 각 페이지 처리 후 불필요한 객체 해제 고려
- 대용량 파일 처리 시 메모리 사용량 모니터링

### 완료 기준
- [x] PDF의 각 페이지가 독립적인 PDF 파일로 분할됨
- [x] 분할된 파일이 올바른 파일명을 가짐
- [x] 분할된 PDF 파일이 유효함 (다른 PDF 뷰어에서 열 수 있음)
- [x] 다양한 페이지 수의 PDF에서 정상 작동 (1페이지, 10페이지, 100페이지 등)

### 테스트 방법
1. **기본 테스트**:
   - 3페이지 PDF 업로드
   - 분할 후 각 페이지가 독립 PDF인지 확인
   - 각 PDF 파일을 다운로드하여 PDF 뷰어에서 열기

2. **경계 케이스 테스트**:
   - 1페이지 PDF 테스트
   - 많은 페이지 수의 PDF 테스트 (50페이지 이상)
   - 다양한 PDF 형식 테스트

3. **유효성 검증**:
   - 분할된 PDF를 Adobe Reader에서 열기
   - 분할된 PDF를 브라우저에서 열기
   - 각 PDF의 페이지 수가 1인지 확인

### 독립성
이 함수는 순수 함수로 구현되므로, UI 없이도 단위 테스트로 완전히 검증 가능합니다.

---

## Phase 6: 개별 페이지 다운로드 기능

### 목표
분할된 PDF 페이지를 개별적으로 다운로드할 수 있는 기능을 구현합니다.

### 작업 내용

#### 6.1 다운로드 유틸리티 함수
- **파일**: `lib/pdf-utils.ts`
- **함수**: `downloadPDF(blob: Blob, fileName: string): void`
- **기능**:
  - Blob URL 생성
  - 임시 `<a>` 태그 생성
  - download 속성 설정
  - 클릭 이벤트 트리거
  - URL 정리 (revokeObjectURL)

#### 6.2 다운로드 컴포넌트 생성
- **파일**: `components/pdf-download.tsx`
- **기능**:
  - PDFInfo를 받아서 각 페이지 표시
  - 각 페이지별 다운로드 버튼
  - 파일명 표시
  - 페이지 번호 표시

#### 6.3 UI 구성
- Card 컴포넌트로 각 페이지 표시
- Button 컴포넌트로 다운로드 버튼
- 파일 정보 표시 (파일명, 총 페이지 수)
- 그리드 레이아웃으로 페이지 목록 표시

#### 6.4 다운로드 이벤트 핸들링
- 버튼 클릭 시 해당 페이지의 Blob 다운로드
- 다운로드 진행 상태 표시 (선택사항)

### 완료 기준
- [x] 각 페이지를 개별적으로 다운로드 가능
- [x] 다운로드된 파일명이 올바름 (`원본파일명_page_N.pdf`)
- [x] 다운로드된 파일이 유효한 PDF임
- [x] 다운로드 후 브라우저 메모리 누수 없음 (Blob URL 정리)

### 테스트 방법
1. **기본 다운로드 테스트**:
   - PDF 업로드 및 분할
   - 각 페이지 다운로드 버튼 클릭
   - 다운로드 폴더에서 파일 확인
   - 파일을 PDF 뷰어에서 열어 유효성 확인

2. **파일명 테스트**:
   - 다양한 파일명의 PDF 테스트
   - 특수문자가 포함된 파일명 테스트
   - 한글 파일명 테스트

3. **메모리 테스트**:
   - 여러 페이지 다운로드 후
   - 브라우저 개발자 도구에서 메모리 사용량 확인
   - Blob URL이 정리되었는지 확인

### 독립성
이 단계는 다운로드 기능만 구현하므로, 실제 PDF 분할 없이도 Mock 데이터로 테스트 가능합니다.

---

## Phase 7: 상태 관리 및 화면 전환

### 목표
업로드 화면과 다운로드 화면 간의 상태 관리 및 전환을 구현합니다.

### 작업 내용

#### 7.1 상태 관리 구조 설계
- **파일**: `app/page.tsx` 또는 커스텀 훅
- **상태**:
  ```typescript
  const [appState, setAppState] = useState<AppState>('upload');
  const [pdfInfo, setPdfInfo] = useState<PDFInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  ```

#### 7.2 상태 전환 로직
- **업로드 완료** → `processing` 상태로 전환
- **처리 완료** → `download` 상태로 전환
- **에러 발생** → `error` 상태로 전환
- **새 파일 업로드** → `upload` 상태로 복귀

#### 7.3 화면 컴포넌트 조건부 렌더링
- **파일**: `app/page.tsx`
- **로직**:
  ```typescript
  {appState === 'upload' && <PDFUpload onFileUpload={handleFileUpload} />}
  {appState === 'processing' && <ProcessingIndicator />}
  {appState === 'download' && pdfInfo && <PDFDownload pdfInfo={pdfInfo} />}
  {appState === 'error' && <ErrorDisplay error={error} />}
  ```

#### 7.4 처리 플로우 통합
- 파일 업로드 → PDF 읽기 → PDF 분할 → 다운로드 화면 전환
- 각 단계에서 에러 발생 시 에러 화면으로 전환

#### 7.5 새 파일 업로드 기능
- 다운로드 화면에서 "새 파일 업로드" 버튼
- 상태 초기화 및 업로드 화면으로 복귀

### 완료 기준
- [x] 파일 업로드 시 자동으로 처리 화면으로 전환
- [x] 처리 완료 시 다운로드 화면으로 전환
- [x] 에러 발생 시 에러 화면 표시
- [x] "새 파일 업로드" 버튼으로 초기 상태로 복귀 가능
- [x] URL이 변경되지 않음 (SPA 방식)

### 테스트 방법
1. **전체 플로우 테스트**:
   - 파일 업로드 → 처리 화면 확인 → 다운로드 화면 확인
   - 각 단계에서 화면 전환 확인

2. **에러 플로우 테스트**:
   - 잘못된 파일 업로드 → 에러 화면 확인
   - 에러 화면에서 재시도 가능한지 확인

3. **상태 복귀 테스트**:
   - 다운로드 화면에서 "새 파일 업로드" 클릭
   - 업로드 화면으로 복귀 확인
   - 이전 상태가 초기화되었는지 확인

### 독립성
이 단계는 상태 관리와 화면 전환만 구현하므로, 실제 PDF 처리 없이도 Mock 데이터로 테스트 가능합니다.

---

## Phase 8: 처리 상태 표시 및 로딩 UI

### 목표
PDF 처리 중 사용자에게 진행 상태를 시각적으로 표시합니다.

### 작업 내용

#### 8.1 처리 상태 컴포넌트 생성
- **파일**: `components/pdf-processor.tsx` 또는 별도 컴포넌트
- **기능**:
  - 로딩 스피너 또는 Progress Bar 표시
  - 처리 중 메시지 표시
  - 진행률 표시 (선택사항)

#### 8.2 진행률 계산 로직
- **파일**: `lib/pdf-utils.ts` (수정)
- **기능**:
  - PDF 분할 시 각 페이지 처리 완료 시점에 진행률 업데이트
  - 콜백 함수를 통해 진행률 전달

#### 8.3 Progress Bar 컴포넌트 활용
- Shadcn Progress 컴포넌트 사용
- 진행률에 따라 애니메이션 표시

#### 8.4 로딩 메시지
- "PDF 파일을 읽는 중..."
- "페이지를 분할하는 중... (1/10)"
- "거의 완료되었습니다..."

### 완료 기준
- [x] 파일 업로드 후 처리 화면이 표시됨
- [x] 로딩 인디케이터가 정상적으로 표시됨
- [x] 진행률이 업데이트됨 (가능한 경우)
- [x] 처리 완료 시 자동으로 다운로드 화면으로 전환됨

### 테스트 방법
1. **로딩 표시 테스트**:
   - PDF 업로드 후 로딩 화면 확인
   - 로딩 인디케이터가 회전하는지 확인

2. **진행률 테스트**:
   - 많은 페이지의 PDF 업로드
   - 진행률이 업데이트되는지 확인

3. **전환 테스트**:
   - 처리 완료 시 자동 전환 확인
   - 전환 애니메이션이 부드러운지 확인

### 독립성
이 단계는 UI 표시만 구현하므로, 실제 처리 없이도 Mock 진행률로 테스트 가능합니다.

---

## Phase 9: 반응형 디자인 적용

### 목표
모바일, 태블릿, 데스크톱에서 모두 잘 작동하도록 반응형 디자인을 적용합니다.

### 작업 내용

#### 9.1 모바일 레이아웃 최적화
- 드래그앤드롭 영역 크기 조정
- 버튼 크기 및 터치 영역 확대
- 텍스트 크기 조정

#### 9.2 그리드 레이아웃 반응형
- 데스크톱: 3-4열 그리드
- 태블릿: 2열 그리드
- 모바일: 1열 그리드

#### 9.3 터치 이벤트 지원
- 모바일에서 드래그앤드롭 대체 방안
- 파일 선택 버튼 강조

#### 9.4 Tailwind 반응형 클래스 적용
- `sm:`, `md:`, `lg:` 브레이크포인트 활용
- 모바일 퍼스트 접근 방식

### 완료 기준
- [x] 모바일에서 정상적으로 작동함
- [x] 태블릿에서 정상적으로 작동함
- [x] 데스크톱에서 정상적으로 작동함
- [x] 모든 화면 크기에서 UI가 깨지지 않음
- [x] 터치 인터랙션이 정상 작동함

### 테스트 방법
1. **브라우저 개발자 도구**:
   - 다양한 디바이스 크기로 테스트
   - iPhone, iPad, Desktop 크기 확인

2. **실제 디바이스 테스트**:
   - 모바일 기기에서 실제 접속
   - 파일 업로드 및 다운로드 테스트

### 독립성
이 단계는 스타일링만 수정하므로, 기능은 그대로 유지하면서 UI만 개선합니다.

---

## Phase 10: 통합 테스트 및 최적화

### 목표
전체 애플리케이션을 통합 테스트하고 성능을 최적화합니다.

### 작업 내용

#### 10.1 통합 테스트 시나리오
1. **정상 플로우**:
   - PDF 업로드 → 처리 → 다운로드 → 새 파일 업로드

2. **에러 플로우**:
   - 잘못된 파일 → 에러 표시 → 재시도 → 성공

3. **다양한 파일 테스트**:
   - 1페이지 PDF
   - 10페이지 PDF
   - 50페이지 이상 PDF
   - 다양한 파일명 (한글, 특수문자)

#### 10.2 성능 최적화
- 메모리 사용량 모니터링
- 대용량 파일 처리 시 Web Worker 고려
- 불필요한 리렌더링 방지 (React.memo, useMemo)

#### 10.3 브라우저 호환성 테스트
- Chrome
- Firefox
- Safari
- Edge

#### 10.4 접근성 개선
- 키보드 네비게이션 지원
- ARIA 레이블 추가
- 색상 대비 확인

#### 10.5 코드 정리
- 사용하지 않는 코드 제거
- 주석 추가
- 코드 포맷팅

### 완료 기준
- [x] 모든 통합 테스트 시나리오 통과
- [x] 주요 브라우저에서 정상 작동
- [x] 성능이 허용 가능한 수준
- [x] 코드가 깔끔하고 유지보수 가능

### 테스트 방법
1. **수동 테스트 체크리스트**:
   - [x] PDF 업로드 (드래그앤드롭)
   - [x] PDF 업로드 (파일 선택)
   - [x] 파일 검증 (잘못된 형식)
   - [x] PDF 분할
   - [x] 개별 페이지 다운로드
   - [x] 에러 처리
   - [x] 새 파일 업로드
   - [x] 반응형 디자인

2. **성능 테스트**:
   - 큰 파일 처리 시간 측정
   - 메모리 사용량 모니터링
   - 페이지 로드 시간 측정

### 독립성
이 단계는 전체 애플리케이션을 테스트하므로, 모든 이전 단계가 완료되어야 합니다.

---

## 개발 일정 추정

| Phase | 작업 시간 추정 | 우선순위 |
|-------|--------------|---------|
| Phase 1 | 1-2시간 | 필수 |
| Phase 2 | 2-3시간 | 필수 |
| Phase 3 | 3-4시간 | 필수 |
| Phase 4 | 2-3시간 | 필수 |
| Phase 5 | 4-5시간 | 필수 |
| Phase 6 | 2-3시간 | 필수 |
| Phase 7 | 2-3시간 | 필수 |
| Phase 8 | 2시간 | 필수 |
| Phase 9 | 3-4시간 | 필수 |
| Phase 10 | 4-6시간 | 필수 |

**총 예상 시간**: 25-35시간

---

## 참고사항

### 각 Phase의 독립성
각 Phase는 독립적으로 테스트 가능하도록 설계되었습니다. 이는 다음을 의미합니다:
- 각 Phase는 이전 Phase의 완료를 기다리지 않고 개발 가능 (의존성 고려)
- 각 Phase는 Mock 데이터나 Stub을 사용하여 테스트 가능
- 각 Phase는 그 자체로 완전한 기능을 제공

### 개발 순서
권장 개발 순서는 위 Phase 순서를 따르되, 필요시 병렬 개발도 가능합니다:
- Phase 1-2: 프로젝트 설정 (순차)
- Phase 3-4: 파일 업로드 및 검증 (순차)
- Phase 5-6: PDF 분할 및 다운로드 (순차)
- Phase 7-8: 상태 관리 및 UI (순차)
- Phase 9-10: 반응형 및 통합 테스트 (순차)

### 테스트 전략
각 Phase마다 다음 테스트를 수행합니다:
1. 단위 테스트 (가능한 경우)
2. 통합 테스트 (컴포넌트 간 상호작용)
3. 수동 테스트 (브라우저에서 직접 확인)
