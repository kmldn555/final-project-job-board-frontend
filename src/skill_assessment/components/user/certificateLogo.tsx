import { Path, Rect, Svg } from "@react-pdf/renderer";

interface CertificateLogoProps {
  size?: number;
}

const CertificateLogo = ({ size = 64 }: CertificateLogoProps) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      {/* Background */}
      <Rect width="64" height="64" rx="12" fill="#5C4033" />

      {/* Handle */}
      <Path
        d="M24 20V15a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5"
        fill="none"
        stroke="#F5EFE6"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Main suitcase */}
      <Rect
        x="9"
        y="19"
        width="46"
        height="34"
        rx="5"
        fill="none"
        stroke="#F5EFE6"
        strokeWidth="4"
      />

      {/* Suitcase details */}
      <Path
        d="M9 32h46M27 32v5h10v-5"
        fill="none"
        stroke="#F5EFE6"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default CertificateLogo;
