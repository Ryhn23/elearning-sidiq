import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { useSidiqBranding } from '@/hooks/useSidiqBranding';

interface AuthShellProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
}

export function AuthShell({ title, description, children }: AuthShellProps) {
  const { pesantrenName, bgUrl } = useSidiqBranding();

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-muted/40 p-4 relative"
      style={
        bgUrl
          ? {
              backgroundImage: `url(${bgUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
      {bgUrl && (
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          aria-hidden="true"
        />
      )}
      <Card className="w-full max-w-md shadow-xl border-primary/10 relative z-10 bg-background/95 backdrop-blur">
        <CardHeader className="space-y-3 items-center text-center">
          <div className="w-16 h-16 flex items-center justify-center mb-2">
            <img
              src="/logo.png"
              alt="Sidiq Logo"
              className="w-full h-full object-contain drop-shadow-sm"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">{title}</CardTitle>
          <CardDescription>
            {description ?? `Sistem E-Learning ${pesantrenName}`}
          </CardDescription>
        </CardHeader>

        <CardContent>{children}</CardContent>

        <CardFooter className="flex flex-col justify-center text-sm text-muted-foreground text-center gap-1">
          <span>© {new Date().getFullYear()} Sidiq.app</span>
          <span className="text-xs">Dilisensikan untuk {pesantrenName}</span>
        </CardFooter>
      </Card>
    </div>
  );
}
