import { Phone, Mail } from 'lucide-react';

interface TopBarProps {
  telepon?: string;
  email?: string;
}

export default function TopBar({
  telepon = '(0362) 1234567',
  email = 'bkpsdm@example.com',
}: TopBarProps) {
  return (
    <div className="bg-blue-800 text-white text-xs">
      <div className="container mx-auto px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="font-semibold tracking-wider uppercase text-center sm:text-left">
          Portal BKPSDM Kabupaten Buleleng
        </p>
        <div className="flex items-center gap-4">
          <a
            href={`tel:${telepon}`}
            className="flex items-center gap-1.5 hover:opacity-80 transition"
          >
            <Phone size={14} />
            <span>{telepon}</span>
          </a>
          <a
            href={`mailto:${email}`}
            className="flex items-center gap-1.5 hover:opacity-80 transition"
          >
            <Mail size={14} />
            <span>{email}</span>
          </a>
        </div>
      </div>
    </div>
  );
}