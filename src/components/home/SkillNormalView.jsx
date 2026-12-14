'use client';

import GravityPills from '@/components/home/GravityPills';
import { useBoundStore } from '@/store/useBoundStore';
import style from '@/styles/SkillNormalView.module.scss';
import { BsInfoCircle } from 'react-icons/bs';
import { TbCube3dSphere } from 'react-icons/tb';

/**
 * SkillNormalView Component
 * Renders the lightweight 2D / Eco view with physics GravityPills, a compact 3D switch, and Performance Center trigger.
 */
export default function SkillNormalView() {
	const enable3D = useBoundStore((state) => state.enable3D);
	const openPerformanceModal = useBoundStore((state) => state.openPerformanceModal);

	return (
		<GravityPills
			headerActions={
				<>
					<button
						type="button"
						className={style.switchModeBtn}
						onClick={enable3D}
						title="Switch to 3D Experience"
					>
						<TbCube3dSphere size={14} />
						<span>Switch to 3D</span>
					</button>
					<button
						type="button"
						className={style.infoIconBtn}
						onClick={openPerformanceModal}
						aria-label="Open Performance Center"
						title="Performance Center"
					>
						<BsInfoCircle size={14} />
					</button>
				</>
			}
		/>
	);
}
