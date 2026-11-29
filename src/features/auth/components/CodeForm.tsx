import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/button';
import { OTP_LENGTH, OtpField } from '@/shared/ui/otp-field';
import { fieldError } from '@/shared/lib/field-error';
import { codeSchema, type CodeValues } from '@/features/auth/model/schema';
import { useCountdown } from '@/features/auth/model/use-countdown';

const RESEND_DELAY_SECONDS = 60;

interface CodeFormProps {
  label: string;
  placeholder: string;
  submitLabel: string;
  resendLabel: string;
  resendInLabel: (seconds: number) => string;
  changeEmailLabel: string;
  pending: boolean;
  resendPending: boolean;
  onSubmit: (code: string) => void;
  onResend: () => void;
  onChangeEmail: () => void;
}

function CodeForm({
  label,
  placeholder,
  submitLabel,
  resendLabel,
  resendInLabel,
  changeEmailLabel,
  pending,
  resendPending,
  onSubmit,
  onResend,
  onChangeEmail,
}: CodeFormProps) {
  const { t } = useTranslation();
  const countdown = useCountdown(RESEND_DELAY_SECONDS);
  const form = useForm<CodeValues>({
    resolver: zodResolver(codeSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: { code: '' },
  });
  const field = form.register('code');
  const submit = form.handleSubmit((values) => {
    onSubmit(values.code);
  });

  return (
    <>
      <form
        className="flex flex-col gap-5"
        noValidate
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        <OtpField
          label={label}
          placeholder={placeholder}
          autoFocus
          error={fieldError(t, form.formState.errors.code?.message)}
          {...field}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, '');
            event.target.value = digits;
            void field.onChange(event);
            if (digits.length === OTP_LENGTH && !pending) {
              void submit();
            }
          }}
        />
        <Button type="submit" fullWidth loading={pending}>
          {submitLabel}
        </Button>
      </form>
      <div className="mt-6 flex flex-col items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          disabled={countdown.remaining > 0}
          loading={resendPending}
          onClick={() => {
            onResend();
            countdown.restart();
          }}
        >
          {countdown.remaining > 0
            ? resendInLabel(countdown.remaining)
            : resendLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={onChangeEmail}>
          {changeEmailLabel}
        </Button>
      </div>
    </>
  );
}

export { CodeForm };
