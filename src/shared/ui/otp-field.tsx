import { type ComponentProps } from 'react';
import { TextField } from '@/shared/ui/text-field';

export const OTP_LENGTH = 6;

function OtpField(props: ComponentProps<typeof TextField>) {
  return (
    <TextField
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={OTP_LENGTH}
      variant="outline"
      className="h-14 text-center font-mono text-2xl tracking-[0.5em]"
      {...props}
    />
  );
}

export { OtpField };
