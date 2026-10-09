import React, { useState } from "react";
import {
    Dimensions,
    Modal,
    Pressable,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

type TabKey = "terms" | "privacy";

interface ContentSection {
  heading: string;
  body: string;
}

const TERMS_CONTENT: ContentSection[] = [
  {
    heading: "1. Acceptance of Terms",
    body: "By creating an account or using uTill's services, you agree to be bound by these Terms & Conditions. If you do not agree, please do not use the app. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "2. Eligibility",
    body: "You must be at least 18 years old and capable of forming a binding contract to use uTill. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "3. Account Registration",
    body: "You agree to provide accurate, current, and complete information during registration and to keep it updated. You are responsible for maintaining the confidentiality of your PIN and account credentials. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "4. Services & Transactions",
    body: "uTill provides airtime, data, cable TV, electricity, and bill payment services. Transaction fees, where applicable, will be disclosed before you confirm a payment. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "5. Prohibited Activities",
    body: "You may not use uTill for fraudulent transactions, money laundering, or any unlawful purpose. uTill reserves the right to suspend or terminate accounts found in violation. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "6. Limitation of Liability",
    body: "uTill is not liable for indirect, incidental, or consequential damages arising from your use of the service, to the extent permitted by law. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "7. Termination",
    body: "uTill may suspend or terminate your account for violation of these terms, suspected fraud, or as required by law. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "8. Changes to These Terms",
    body: "We may update these Terms from time to time. Continued use of the app after changes constitutes acceptance of the revised terms. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "9. Governing Law",
    body: "These Terms are governed by the laws of the Federal Republic of Nigeria. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "10. Contact Us",
    body: "If you have questions about these Terms, reach us at support@utill.app. [Placeholder content — replace with final copy.]",
  },
];

const PRIVACY_CONTENT: ContentSection[] = [
  {
    heading: "1. Information We Collect",
    body: "We collect information you provide directly (name, phone number, email) and information generated through your use of the app (transaction history, device information). [Placeholder content — replace with final copy.]",
  },
  {
    heading: "2. How We Use Your Information",
    body: "We use your information to process transactions, verify your identity, provide customer support, and improve our services. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "3. Data Sharing & Third Parties",
    body: "We share information with payment processors, telecom and utility providers, and regulators only as necessary to complete your transactions or comply with the law. We do not sell your personal data. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "4. Data Security",
    body: "We use industry-standard measures, including encryption, to protect your information. No method of transmission or storage is 100% secure. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "5. Your Rights",
    body: "You may request access to, correction of, or deletion of your personal data, subject to applicable law. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "6. Cookies & Tracking",
    body: "uTill may use device identifiers and analytics tools to understand app usage and improve performance. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "7. Children's Privacy",
    body: "uTill is not intended for users under 18. We do not knowingly collect data from minors. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "8. Changes to This Policy",
    body: "We may update this Privacy Policy periodically. We will notify you of material changes within the app. [Placeholder content — replace with final copy.]",
  },
  {
    heading: "9. Contact Us",
    body: "For privacy questions or requests, contact us at privacy@utill.app. [Placeholder content — replace with final copy.]",
  },
];

interface TermsPrivacyModalProps {
  visible: boolean;
  onClose: () => void;
  initialTab?: TabKey;
}

export const TermsPrivacyModal = ({
  visible,
  onClose,
  initialTab = "terms",
}: TermsPrivacyModalProps) => {
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);

  // Jump to whichever tab was requested every time the sheet opens
  React.useEffect(() => {
    if (visible) setActiveTab(initialTab);
  }, [visible, initialTab]);

  const content = activeTab === "terms" ? TERMS_CONTENT : PRIVACY_CONTENT;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View className="flex-1 justify-end bg-black/60">
        {/* Backdrop — tap to dismiss */}
        <Pressable className="absolute inset-0" onPress={onClose} />

        <View
          className="bg-background-dark rounded-t-3xl"
          style={{ maxHeight: Dimensions.get("window").height * 0.85 }}
        >
          {/* Handle */}
          <View className="items-center pt-3">
            <View className="w-10 h-1.5 rounded-full bg-foreground-muted-dark/40" />
          </View>

          {/* Header */}
          <View className="flex-row items-center justify-between px-5 pt-4 pb-2">
            <Text className="text-white text-lg font-PoppinsSemiBold">
              Legal Information
            </Text>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              className="w-8 h-8 rounded-full items-center justify-center bg-white/10"
            >
              <Text className="text-white text-base font-PoppinsMedium">✕</Text>
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View className="flex-row px-5 mt-2 mb-1 gap-2">
            <TouchableOpacity
              onPress={() => setActiveTab("terms")}
              className={`flex-1 py-2.5 rounded-lg items-center ${
                activeTab === "terms" ? "bg-[#065f46]" : "bg-white/5"
              }`}
            >
              <Text
                className={`font-PoppinsMedium text-sm ${
                  activeTab === "terms"
                    ? "text-white"
                    : "text-foreground-muted-dark"
                }`}
              >
                Terms & Conditions
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab("privacy")}
              className={`flex-1 py-2.5 rounded-lg items-center ${
                activeTab === "privacy" ? "bg-[#065f46]" : "bg-white/5"
              }`}
            >
              <Text
                className={`font-PoppinsMedium text-sm ${
                  activeTab === "privacy"
                    ? "text-white"
                    : "text-foreground-muted-dark"
                }`}
              >
                Privacy Policy
              </Text>
            </TouchableOpacity>
          </View>

          {/* Scrollable content */}
          <ScrollView
            className="px-5"
            contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}
            showsVerticalScrollIndicator={false}
          >
            <Text className="text-foreground-muted-dark text-xs font-PoppinsRegular mb-4">
              Last updated: June 2026
            </Text>
            {content.map((section, index) => (
              <View key={index} className="mb-5">
                <Text className="text-white text-sm font-PoppinsSemiBold mb-1.5">
                  {section.heading}
                </Text>
                <Text className="text-foreground-muted-dark text-sm font-PoppinsRegular leading-5">
                  {section.body}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default TermsPrivacyModal;
