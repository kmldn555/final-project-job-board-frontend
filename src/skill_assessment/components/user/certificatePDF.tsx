import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import CertificateLogo from "./certificateLogo";

interface CertificatePDFProps {
  recipientName: string;
  assessmentName: string;
  certificateCode: string;
  passDate: string;
}

const VERIFICATION_URL = "http://localhost:5173/verification-certificate";

const styles = StyleSheet.create({
  page: {
    padding: 24,
    backgroundColor: "#FFFFFF",
    fontFamily: "Helvetica",
  },
  outerBorder: {
    flex: 1,
    borderWidth: 3,
    borderColor: "#0B1F3A",
    padding: 7,
  },
  innerBorder: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: "#F5B301",
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 18,
  },
  brand: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0B1F3A",
    letterSpacing: 3,
  },
  divider: {
    width: 100,
    height: 2,
    backgroundColor: "#F5B301",
    marginBottom: 18,
  },
  heading: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#0B1F3A",
    letterSpacing: 2,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 10,
    color: "#526A85",
    letterSpacing: 1,
    marginBottom: 22,
  },
  awardedText: {
    fontSize: 11,
    color: "#526A85",
    marginBottom: 10,
  },
  recipientName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#0B1F3A",
    textAlign: "center",
    marginBottom: 12,
  },
  description: {
    fontSize: 11,
    color: "#526A85",
    marginBottom: 8,
  },
  assessmentName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1B3A5C",
    textAlign: "center",
    marginBottom: 20,
  },
  passDate: {
    fontSize: 10,
    color: "#526A85",
    marginBottom: 22,
  },
  certificateCode: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#0B1F3A",
    marginBottom: 8,
  },
  verificationText: {
    fontSize: 8,
    color: "#526A85",
    textAlign: "center",
  },
  verificationUrl: {
    fontSize: 9,
    color: "#1B3A5C",
    fontWeight: "bold",
    marginTop: 4,
  },
  footer: {
    position: "absolute",
    bottom: 12,
    fontSize: 8,
    color: "#526A85",
  },
});

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
};

const CertificatePDF = ({
  recipientName,
  assessmentName,
  certificateCode,
  passDate,
}: CertificatePDFProps) => {
  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.outerBorder}>
          <View style={styles.innerBorder}>
            <View style={styles.brandContainer}>
              <CertificateLogo size={42} />
              <Text style={styles.brand}>HIREHUB</Text>
            </View>

            <View style={styles.divider} />

            <Text style={styles.heading}>CERTIFICATE</Text>
            <Text style={styles.subtitle}>OF SKILL ASSESSMENT ACHIEVEMENT</Text>

            <Text style={styles.awardedText}>
              This certificate is proudly awarded to
            </Text>

            <Text style={styles.recipientName}>{recipientName}</Text>

            <Text style={styles.description}>
              For successfully completing the skill assessment
            </Text>

            <Text style={styles.assessmentName}>{assessmentName}</Text>

            <Text style={styles.passDate}>
              Date of Achievement: {formatDate(passDate)}
            </Text>

            <Text style={styles.certificateCode}>
              Certificate ID: {certificateCode}
            </Text>

            <Text style={styles.verificationText}>
              Verify this certificate by entering the certificate ID at:
            </Text>

            <Text style={styles.verificationUrl}>{VERIFICATION_URL}</Text>

            <Text style={styles.footer}>
              HIREHUB - Professional Skill Assessment Platform
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default CertificatePDF;
