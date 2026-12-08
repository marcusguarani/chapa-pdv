import styled from 'styled-components';

const Wrap = styled.div<{ $claro?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
  font-size: 18px;
  letter-spacing: -0.02em;
  color: ${({ $claro }) => ($claro ? '#fff' : 'inherit')};

  span em { font-style: normal; color: ${({ theme }) => theme.cores.primaria}; }
`;

export function Logo({ claro, soIcone }: { claro?: boolean; soIcone?: boolean }) {
  return (
    <Wrap $claro={claro}>
      <svg width="34" height="34" viewBox="0 0 64 64" aria-hidden>
        <rect width="64" height="64" rx="14" fill={claro ? '#2C3038' : '#1C1F24'} />
        <path d="M14 28c0-9 8-15 18-15s18 6 18 15H14z" fill="#FF7A1A" />
        <rect x="12" y="31" width="40" height="6" rx="3" fill="#7C3F12" />
        <rect x="13" y="39" width="38" height="4" rx="2" fill="#FACC15" />
        <path d="M14 45h36c0 4-3 7-7 7H21c-4 0-7-3-7-7z" fill="#FF7A1A" />
      </svg>
      {!soIcone && (
        <span>
          Chapa <em>PDV</em>
        </span>
      )}
    </Wrap>
  );
}
