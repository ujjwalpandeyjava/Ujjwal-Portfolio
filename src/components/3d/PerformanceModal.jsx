'use client';
import { useBoundStore } from '@/store/useBoundStore';
import { Button, Group, Modal, Stack, Text } from '@mantine/core';
import { useEffect, useState } from 'react';
import { BsRobot, BsLightningChargeFill, BsLayersFill } from "react-icons/bs";
import { TbCube3dSphere } from "react-icons/tb";

const PerformanceModal = () => {
	const [isHydrated, setIsHydrated] = useState(false);

	const isModalOpen = useBoundStore((state) => state.isPerformanceModalOpen);
	const openModal = useBoundStore((state) => state.openPerformanceModal);
	const closeModal = useBoundStore((state) => state.closePerformanceModal);
	const show3D = useBoundStore((state) => state.show3DModel);
	const enable3D = useBoundStore((state) => state.enable3D);
	const disable3D = useBoundStore((state) => state.disable3D);
	const isLowPerf = useBoundStore((state) => state.isLowPerformanceMode);

	// 1. Wait for hydration to ensure we can read sessionStorage
	useEffect(() => {
		setIsHydrated(true);
	}, []);

	// 2. Logic to auto-prompt suggestion after 8 seconds if 3D is running smoothly
	useEffect(() => {
		if (isHydrated && !isLowPerf && show3D) {
			const timer = setTimeout(() => openModal(), 8000);
			return () => clearTimeout(timer);
		}
	}, [isHydrated, isLowPerf, show3D, openModal]);

	const handleEnable3D = () => {
		enable3D();
		closeModal();
	};

	const handleDisable3D = () => {
		disable3D();
		closeModal();
	};

	// Don't render anything until hydrated to prevent SSR/CSR mismatch
	if (!isHydrated) return null;

	return (
		<Modal
			opened={isModalOpen}
			onClose={closeModal}
			title={
				<Group gap="sm" style={{ padding: '0.25rem 0' }}>
					<div style={{
						width: '42px',
						height: '42px',
						borderRadius: '50%',
						backgroundColor: 'var(--icon-bg)',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						color: 'var(--accent-color)'
					}}>
						<BsRobot size={22} />
					</div>
					<div>
						<Text fw={750} size="md" style={{ color: 'var(--text-primary)', lineHeight: '1.2' }}>Performance Center</Text>
						<Text size="xs" style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Customize rendering & visual fidelity</Text>
					</div>
				</Group>
			}
			centered
			radius="24px"
			padding="xl"
			size="md"
			styles={{
				header: {
					borderBottom: '1px solid var(--card-border)',
					paddingBottom: '14px',
					marginBottom: '16px',
					backgroundColor: 'var(--card-bg)',
				},
				close: {
					color: 'var(--text-secondary)',
					borderRadius: '50%',
				},
				content: {
					backgroundColor: 'var(--card-bg)',
				}
			}}
			overlayProps={{
				backgroundOpacity: 0.5,
				blur: 10,
			}}>
			<Stack gap="md">
				{/* Gradient Card */}
				<div style={{
					background: show3D 
						? 'linear-gradient(135deg, #0b2545 0%, #134074 50%, #1d4e89 100%)'
						: 'linear-gradient(135deg, #1e1e38 0%, #2e2a72 50%, #4338ca 100%)',
					borderRadius: '20px',
					padding: '1.5rem',
					position: 'relative',
					color: '#ffffff',
					boxShadow: '0 10px 25px rgba(11, 37, 69, 0.15)',
					overflow: 'hidden'
				}}>
					{/* Decorative background light overlay */}
					<div style={{
						position: 'absolute',
						top: '-50%',
						right: '-20%',
						width: '200px',
						height: '200px',
						background: 'radial-gradient(circle, rgba(99, 102, 241, 0.35) 0%, transparent 70%)',
						pointerEvents: 'none',
					}} />

					<Group justify="space-between" align="center" mb="md">
						<span style={{
							fontSize: '10px',
							fontWeight: '800',
							letterSpacing: '0.5px',
							background: show3D ? 'rgba(56, 189, 248, 0.25)' : 'rgba(129, 140, 248, 0.28)',
							border: show3D ? '1px solid rgba(56, 189, 248, 0.5)' : '1px solid rgba(165, 180, 252, 0.5)',
							padding: '5px 12px',
							borderRadius: '20px',
							textTransform: 'uppercase',
							color: '#f1f5f9',
							backdropFilter: 'blur(4px)',
						}}>
							{show3D ? '3D Mode Active' : '2D Mode Active'}
						</span>

						<div style={{
							width: '38px',
							height: '38px',
							borderRadius: '12px',
							border: '1px solid rgba(255, 255, 255, 0.2)',
							backgroundColor: 'rgba(255, 255, 255, 0.08)',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							color: '#ffffff',
							backdropFilter: 'blur(4px)',
						}}>
							<BsLightningChargeFill size={18} />
						</div>
					</Group>

					<Text fw={800} style={{ fontSize: '1.35rem', lineHeight: '1.25', color: '#ffffff', marginBottom: '10px' }}>
						Choose Your Visual Experience
					</Text>

					<Text size="sm" style={{ color: 'rgba(255, 255, 255, 0.78)', lineHeight: '1.5' }}>
						Switch between the lightweight 2D physics canvas and the interactive 3D skills sphere anytime based on your device and preference.
					</Text>
				</div>

				{/* Detail Card */}
				<div style={{
					backgroundColor: 'var(--bg-light)',
					border: '1px solid var(--card-border)',
					borderRadius: '16px',
					padding: '1.25rem',
					boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.05)',
				}}>
					<Text fw={750} size="sm" style={{ color: 'var(--text-primary)', marginBottom: '6px' }}>
						2D vs 3D Mode
					</Text>
					<Text size="xs" style={{ color: 'var(--text-secondary)', lineHeight: '1.5', fontWeight: '500' }}>
						2D Mode keeps GPU usage low for smooth, battery-friendly browsing. 3D Mode unlocks the interactive WebGL skills sphere.
					</Text>
				</div>

				{/* Action Buttons — identical layout, active mode highlighted by color */}
				<Group grow gap="md" mt="xs">
					<Button
						size="md"
						radius="xl"
						variant={!show3D ? 'filled' : 'default'}
						leftSection={<BsLayersFill size={15} />}
						style={!show3D ? {
							background: 'linear-gradient(135deg, #4338ca 0%, #6366f1 100%)',
							color: '#ffffff',
							fontWeight: '600',
							boxShadow: '0 4px 14px rgba(67, 56, 202, 0.35)',
						} : {
							fontWeight: '600',
						}}
						onClick={handleDisable3D}
					>
						2D Mode
					</Button>

					<Button
						size="md"
						radius="xl"
						variant={show3D ? 'filled' : 'default'}
						leftSection={<TbCube3dSphere size={16} />}
						style={show3D ? {
							background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
							color: '#ffffff',
							fontWeight: '600',
							boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)',
						} : {
							fontWeight: '600',
						}}
						onClick={handleEnable3D}
					>
						3D Mode
					</Button>
				</Group>
			</Stack>
		</Modal>
	);
};

export default PerformanceModal;