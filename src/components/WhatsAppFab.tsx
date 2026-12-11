import { whatsappLink } from "@/lib/site";
import { IconWhatsApp } from "./Icons";

export function WhatsAppFab() {
  return (
    <a
      className="wa-fab"
      href={whatsappLink("Hi LearnFun! I'd like to know more about the AI classes.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with LearnFun on WhatsApp"
    >
      <IconWhatsApp size={28} />
      <span className="wa-text">Chat on WhatsApp</span>
    </a>
  );
}
