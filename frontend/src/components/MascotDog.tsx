interface MascotDogProps {
  variant?: 'hero' | 'intro';
  excited?: boolean;
  className?: string;
}

export function MascotDog({
  variant = 'hero',
  excited = false,
  className = '',
}: MascotDogProps) {
  return (
    <div
      className={`mascot-3d mascot-3d--${variant} ${excited ? 'mascot-3d--excited' : ''} ${className}`.trim()}
    >
      <img
        src="/brand/mascot-3d.png"
        alt="Маскот Дай Лапу — дружелюбный 3D пёсик в жёлтой кепке машет лапкой"
        className="mascot-3d__img"
        draggable={false}
      />
    </div>
  );
}
