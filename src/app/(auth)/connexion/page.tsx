'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

type FormData = z.infer<typeof schema>;

export default function ConnexionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') ?? '/compte';
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const res = await signIn('credentials', {
        redirect: false,
        email: data.email,
        password: data.password,
      });

      if (res?.error) {
        toast.error('Email ou mot de passe incorrect');
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-12">
          <Link href="/" className="font-cormorant text-2xl tracking-[0.3em] text-blanc uppercase">
            OUTRENOIR
          </Link>
          <div className="divider-or mt-4 mb-6" />
          <h1 className="font-cormorant text-display-sm text-blanc font-light">Connexion</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Adresse email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Mot de passe"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" size="lg" variant="gold" fullWidth loading={loading}>
            Se connecter
          </Button>
        </form>

        <div className="mt-8 text-center space-y-3">
          <p className="font-inter text-xs text-blanc/30">
            Pas encore de compte ?{' '}
            <Link href="/inscription" className="text-or hover:text-or-clair transition-colors">
              Créer un compte
            </Link>
          </p>
          <Link
            href="/boutique"
            className="block font-inter text-[10px] text-blanc/20 hover:text-blanc/50 transition-colors"
          >
            Continuer sans compte
          </Link>
        </div>
      </div>
    </div>
  );
}
