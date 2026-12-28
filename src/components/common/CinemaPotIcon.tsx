import { useId } from "react";
import type { SVGProps } from "react";

export interface CinemaPotIconProps extends SVGProps<SVGSVGElement> {
  /**
   * "default": Full-color CinemaPot brand mark (#C93B3B background + #333333 pot).
   * "inverted": Transparent background with swapped brand colors (#C93B3B pot + #333333 details).
   * "monochrome": Single-color silhouette using currentColor with transparent cutouts.
   */
  variant?: "default" | "inverted" | "monochrome";
  size?: number | string;
}

const PotBodyAndHandles = ({ fill }: { fill: string }) => (
  <g fill={fill}>
    {/* knob */}
    <path d="M490 300L472 210C469 192 482 182 500 182H614C634 182 643 194 639 212L622 300Z" />
    {/* lid */}
    <path d="M177 420C185 390 215 368 270 352C350 320 430 298 556 298C682 298 762 320 842 352C897 368 927 390 935 420Z" />
    {/* body and handles */}
    <path d="M145 440H968V470L1068 441C1090 436 1106 448 1106 470V500C1106 512 1098 520 1086 521L1055 521L968 582V838C968 866 955 888 930 910C880 955 800 981 700 981H420C320 981 235 955 184 910C158 887 145 865 145 838V610C140 590 125 570 100 556L52 522H34C16 521 7 509 7 494V466C7 446 22 436 45 441L145 470Z" />
  </g>
);

const PotCutouts = ({ color }: { color: string }) => (
  <g fill={color}>
    {/* lid highlights */}
    <path
      d="M495 205L502 241M213 402L252 382"
      fill="none"
      stroke={color}
      strokeWidth={17}
      strokeLinecap="round"
    />
    {/* side ticks */}
    <rect x={157} y={638} width={23} height={25} />
    <rect x={157} y={678} width={23} height={25} />
    <rect x={157} y={718} width={23} height={25} />
    <rect x={157} y={757} width={23} height={25} />
    <rect x={157} y={796} width={23} height={25} />
    <rect x={932} y={638} width={23} height={25} />
    <rect x={932} y={678} width={23} height={25} />
    <rect x={932} y={718} width={23} height={25} />
    <rect x={932} y={757} width={23} height={25} />
    <rect x={932} y={796} width={23} height={25} />
    {/* film reel */}
    <g transform="translate(551 708) scale(1.38) translate(-551 -708)">
      <circle cx={551} cy={708} r={162} fill="none" stroke={color} strokeWidth={15} />
      <circle cx={551} cy={708} r={137} />
    </g>
  </g>
);

const ReelSpokes = ({ fill }: { fill: string }) => (
  <g fill={fill} transform="translate(551 708) scale(1.38) translate(-551 -708)">
    <ellipse cx={551} cy={622} rx={27} ry={39} transform="rotate(-90 551 622)" />
    <ellipse cx={625.5} cy={665} rx={27} ry={39} transform="rotate(-30 625.5 665)" />
    <ellipse cx={625.5} cy={751} rx={27} ry={39} transform="rotate(30 625.5 751)" />
    <ellipse cx={551} cy={794} rx={27} ry={39} transform="rotate(90 551 794)" />
    <ellipse cx={476.5} cy={751} rx={27} ry={39} transform="rotate(150 476.5 751)" />
    <ellipse cx={476.5} cy={665} rx={27} ry={39} transform="rotate(210 476.5 665)" />
    <circle cx={551} cy={708} r={47} />
  </g>
);

/**
 * Reusable CinemaPot brand icon component rendered from the primary vector mark.
 */
const CinemaPotIcon = ({
  variant = "default",
  size,
  className,
  "aria-hidden": ariaHidden,
  "aria-label": ariaLabel,
  ...props
}: CinemaPotIconProps) => {
  const maskId = useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1119 1119"
      width={size}
      height={size}
      className={className}
      role={ariaHidden ? undefined : "img"}
      aria-hidden={ariaHidden}
      aria-label={ariaHidden ? undefined : ariaLabel ?? "CinemaPot"}
      {...props}
    >
      {variant === "monochrome" ? (
        <>
          <defs>
            <mask id={maskId}>
              <rect width={1119} height={1119} fill="#000000" />
              <PotBodyAndHandles fill="#FFFFFF" />
              <PotCutouts color="#000000" />
              <ReelSpokes fill="#FFFFFF" />
            </mask>
          </defs>
          <rect width={1119} height={1119} fill="currentColor" mask={`url(#${maskId})`} />
        </>
      ) : variant === "inverted" ? (
        <>
          <PotBodyAndHandles fill="#C93B3B" />
          <PotCutouts color="#333333" />
          <ReelSpokes fill="#C93B3B" />
        </>
      ) : (
        <>
          <rect width={1119} height={1119} fill="#C93B3B" />
          <PotBodyAndHandles fill="#333333" />
          <PotCutouts color="#C93B3B" />
          <ReelSpokes fill="#333333" />
        </>
      )}
    </svg>
  );
};

export default CinemaPotIcon;
