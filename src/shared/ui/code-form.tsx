import { type ChangeEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Button } from '@/shared/ui/button';
import { type ButtonVariantProps } from '@/shared/ui/button-variants';
import { OTP_LENGTH, OtpField } from '@/shared/ui/otp-field';
import { fieldError } from '@/shared/lib/field-error';
import { useCountdown } from '@/shared/lib/use-countdown';

const RESEND_DELAY_SECONDS = 60;

const codeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, { error: 'validation.code' }),
});

type CodeValues = z.infer<typeof codeSchema>;

interface CodeFormProps {
  label: string;
  placeholder: string;
  submitLabel: string;
  resendLabel: string;
  resendInLabel: (seconds: number) => string;
  secondaryAction: { label: string; onClick: () => void };
  submitVariant?: ButtonVariantProps['variant'];
  autoSubmit?: boolean;
  pending: boolean;
  resendPending: boolean;
  onSubmit: (code: string) => void;
  onResend: () => void;
}

function CodeForm({
  label,
  placeholder,
  submitLabel,
  resendLabel,
  resendInLabel,
  secondaryAction,
  submitVariant,
  autoSubmit = true,
  pending,
  resendPending,
  onSubmit,
  onResend,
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

  const handleCodeChange = (
    event: ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    const digits = event.target.value.replace(/\D/g, '');
    event.target.value = digits;
    void field.onChange(event);
    if (autoSubmit && digits.length === OTP_LENGTH && !pending) {
      void submit();
    }
  };

  const handleResend = () => {
    onResend();
    countdown.restart();
  };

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
          onChange={handleCodeChange}
        />
        <Button
          type="submit"
          variant={submitVariant}
          fullWidth
          loading={pending}
        >
          {submitLabel}
        </Button>
      </form>
      <div className="mt-6 flex flex-col items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          disabled={countdown.remaining > 0}
          loading={resendPending}
          onClick={handleResend}
        >
          {countdown.remaining > 0
            ? resendInLabel(countdown.remaining)
            : resendLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={secondaryAction.onClick}>
          {secondaryAction.label}
        </Button>
      </div>
    </>
  );
}

export { CodeForm };
