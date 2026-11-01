import React, { useState, useEffect } from 'react';
import { User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface UserAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showName?: boolean;
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  size = 'md',
  showName = false,
  className = '',
}) => {
  const { user, userProfile } = useAuth();
  const [imgError, setImgError] = useState(false);

  // Determine user display name
  const fullName =
    userProfile?.fullName ||
    user?.displayName ||
    user?.providerData?.find((p) => Boolean(p.displayName))?.displayName ||
    (user?.email ? user.email.split('@')[0] : null);

  // Determine real user avatar image source from Google account, providerData, or user profile
  const photoUrl =
    user?.photoURL ||
    user?.providerData?.find((p) => Boolean(p.photoURL))?.photoURL ||
    userProfile?.photoURL ||
    null;

  // Crucial fix: Reset imgError when the user or photoUrl changes so new login photos display immediately
  useEffect(() => {
    setImgError(false);
  }, [user?.uid, user?.photoURL, userProfile?.photoURL]);

  // Determine initials fallback
  const getInitials = (name: string | null) => {
    if (!name || !name.trim()) return 'A';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2 && parts[0]?.[0] && parts[1]?.[0]) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return (parts[0] || 'A').slice(0, 2).toUpperCase();
  };

  const initials = getInitials(fullName);

  const sizeClasses = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-11 h-11 text-sm',
    xl: 'w-14 h-14 text-base',
  };

  const avatarBox = (
    <div className="relative shrink-0 inline-flex">
      <div
        className={`relative rounded-full overflow-hidden shrink-0 border-2 transition-all ${sizeClasses[size]} ${
          user
            ? 'border-[#245BFF] bg-[#EEF3FF] text-[#245BFF] shadow-xs'
            : 'border-slate-200 bg-slate-100 text-slate-500'
        } flex items-center justify-center font-bold select-none ${className}`}
      >
        {user && photoUrl && !imgError ? (
          <img
            key={photoUrl}
            src={photoUrl}
            alt={fullName || 'Athlete Account'}
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
            loading="eager"
            onError={() => {
              console.warn('Avatar image error, falling back to initials for:', fullName);
              setImgError(true);
            }}
            className="w-full h-full object-cover rounded-full"
          />
        ) : user ? (
          <span className="font-black tracking-tight">{initials}</span>
        ) : (
          <UserIcon className="w-4 h-4 text-slate-400" />
        )}
      </div>

      {/* Online / Logged-in verified badge dot */}
      {user && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white shadow-xs"
          title="Verified Account"
        />
      )}
    </div>
  );

  if (!showName) return avatarBox;

  return (
    <div className="flex items-center gap-2.5 min-w-0">
      {avatarBox}
      <div className="text-left min-w-0 truncate">
        <p className="text-xs font-bold text-[#111111] leading-tight truncate">
          {user ? fullName : 'Sign In'}
        </p>
        <p className="text-[10px] text-slate-400 font-medium truncate">
          {user ? (user.email || 'Verified Athlete') : 'Guest Account'}
        </p>
      </div>
    </div>
  );
};
