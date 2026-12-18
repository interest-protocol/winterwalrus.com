import { formatAddress } from '@mysten/sui/utils';
import { Button, Div, Img, P } from '@stylin.js/elements';
import BigNumber from 'bignumber.js';
import Link from 'next/link';
import { FC, useCallback } from 'react';
import Skeleton from 'react-loading-skeleton';

import { ExternalLinkSVG } from '@/components/svg';
import { ExplorerMode, NFT_IMAGE } from '@/constants';
import { useCanWithdrawEarly } from '@/hooks/use-can-withdraw-early';
import useEpochData from '@/hooks/use-epoch-data';
import { useGetExplorerUrl } from '@/hooks/use-get-explorer-url';
import { useModal } from '@/hooks/use-modal';
import { useNodeName } from '@/hooks/use-node';
import { usePendingRewards } from '@/hooks/use-pending-rewards';
import { useStakingObject } from '@/hooks/use-staking-object';
import { TYPES } from '@/lib/blizzard';
import { FixedPointMath } from '@/lib/entities/fixed-point-math';
import { formatDuration, formatTokenAmount } from '@/utils';
import LSTNFTsCoinsRowModal from '@/views/portfolio/components/nft/nft-assets/nft-assets-item/nft-assets-item-modal';
import { useStakingAction } from '@/views/portfolio/components/nft/nft-assets/staking-assets-item.hooks';
import StakingAssetsItemLoading from '@/views/portfolio/components/nft/nft-assets/staking-assets-item-loading';

import {
  LST_NFTS_GRID_AREAS,
  LST_NFTS_GRID_COLUMNS,
} from './lst-nftsl.constants';

const STATUS_STYLES = {
  ready: { bg: '#C484F614', color: '#C484F6' },
  withdrawing: { bg: '#83F34E14', color: '#83F34E' },
  default: { bg: '#FFFFFF14', color: '#FFFFFF' },
};

const LSTNFTsCoinsRow: FC<{ id: string }> = ({ id }) => {
  const { data } = useEpochData();
  const { setContent } = useModal();
  const getExplorerUrl = useGetExplorerUrl();
  const { stakingObject, isLoading } = useStakingObject(id);
  const { data: canWithdrawEarly } = useCanWithdrawEarly(id);
  const { data: pendingRewards, isLoading: rewardsLoading } =
    usePendingRewards(id);

  const { nodeName } = useNodeName(stakingObject?.nodeId);

  const isActivated = useCallback(
    (activationEpoch: number) =>
      !!(data?.currentEpoch && activationEpoch <= data.currentEpoch),
    [data?.currentEpoch]
  );

  const { onBurn, loading } = useStakingAction(
    stakingObject,
    isActivated,
    canWithdrawEarly
  );

  if (isLoading) return <StakingAssetsItemLoading />;

  if (!stakingObject) return null;

  const { type, state, objectId, withdrawEpoch, activationEpoch, principal } =
    stakingObject;

  const isNative = type === TYPES.STAKED_WAL;
  const isWithdrawing = state === 'Withdrawing';
  const activation = Number(withdrawEpoch ?? activationEpoch);

  const activationTime = data
    ? (activation - (data.currentEpoch + 1)) * data.epochDurationMs +
      data.msUntilNextEpoch
    : 0;

  const activated = isActivated(activation);
  // Stake that has not activated yet can be pulled out right away.
  const earlyWithdraw = isNative && state === 'Staked' && !!canWithdrawEarly;
  const canAct = activated || earlyWithdraw;
  const timeLeft = formatDuration(activationTime);

  const actionLabel = isNative
    ? state === 'Staked' && !canWithdrawEarly
      ? 'Unstake'
      : 'Withdraw'
    : loading
      ? 'Getting...'
      : 'Get LST';

  const statusLabel =
    state === 'Ready to Get' || (isWithdrawing && activated)
      ? 'Ready To Withdraw'
      : isWithdrawing
        ? 'Withdrawing'
        : state === 'Staked' || state === 'staked'
          ? activated
            ? 'Staked'
            : 'Pending'
          : state;

  const statusHint = !data
    ? ''
    : !isNative
      ? activated
        ? 'Ready to convert'
        : `Ready in ${timeLeft}`
      : isWithdrawing
        ? activated
          ? 'Ready to withdraw now'
          : `Withdrawable in ${timeLeft}`
        : activated
          ? 'Earning rewards'
          : earlyWithdraw
            ? `Activates in ${timeLeft} · can withdraw now`
            : `Activates in ${timeLeft}`;

  const statusStyle =
    statusLabel === 'Ready To Withdraw'
      ? STATUS_STYLES.ready
      : statusLabel === 'Withdrawing'
        ? STATUS_STYLES.withdrawing
        : STATUS_STYLES.default;

  const openModal = () =>
    setContent(
      <LSTNFTsCoinsRowModal
        nodeName={nodeName}
        isActivated={isActivated}
        activationTime={activationTime}
        {...stakingObject}
      />,
      { title: 'NFT Details' }
    );

  const stakedAmount = principal
    ? formatTokenAmount(FixedPointMath.toNumber(BigNumber(principal)))
    : '-';

  return (
    <Div
      display="grid"
      color="#ffffff"
      cursor="pointer"
      border="1px solid"
      alignItems="center"
      onClick={openModal}
      borderColor="#FFFFFF1A"
      borderRadius="0.625rem"
      transition="all 300ms linear"
      nHover={{ borderColor: '#99EFE44D' }}
      p={['0.75rem', '0.75rem', '1rem']}
      columnGap="0.75rem"
      rowGap={['1rem', '1rem', '0']}
      gridTemplateAreas={LST_NFTS_GRID_AREAS}
      gridTemplateColumns={LST_NFTS_GRID_COLUMNS}
    >
      <Div
        gridArea="id"
        minWidth="0"
        display="flex"
        alignItems="center"
        gap="0.75rem"
      >
        <Img
          alt={type}
          width="2.5rem"
          height="2.5rem"
          flexShrink="0"
          borderRadius="0.5rem"
          src={NFT_IMAGE[type]}
        />
        <Div minWidth="0">
          <Link
            target="_blank"
            onClick={(e) => e.stopPropagation()}
            href={getExplorerUrl(objectId, ExplorerMode.Object)}
          >
            <Div
              gap="0.5rem"
              display="flex"
              fontSize="0.875rem"
              alignItems="center"
              nHover={{ color: '#99EFE4' }}
            >
              <P fontFamily="JetBrains Mono">
                {objectId ? formatAddress(objectId) : ''}
              </P>
              <ExternalLinkSVG maxWidth="0.85rem" width="100%" />
            </Div>
          </Link>
          <P
            fontSize="0.75rem"
            color="#FFFFFF80"
            overflow="hidden"
            whiteSpace="nowrap"
            textOverflow="ellipsis"
          >
            {nodeName}
          </P>
        </Div>
      </Div>
      <Div gridArea="staked" textAlign={['left', 'left', 'center']}>
        <P
          fontSize="0.75rem"
          color="#FFFFFF80"
          display={['block', 'block', 'none']}
        >
          Staked
        </P>
        <P fontSize="0.875rem" fontFamily="JetBrains Mono" whiteSpace="nowrap">
          {stakedAmount}
        </P>
      </Div>
      <Div gridArea="value" textAlign={['left', 'left', 'center']}>
        <P
          fontSize="0.75rem"
          color="#FFFFFF80"
          display={['block', 'block', 'none']}
        >
          To Withdraw
        </P>
        <P fontSize="0.875rem" fontFamily="JetBrains Mono" whiteSpace="nowrap">
          {rewardsLoading ? (
            <Skeleton width="4rem" />
          ) : (
            formatTokenAmount(
              FixedPointMath.toNumber(
                BigNumber(principal).plus(String(pendingRewards ?? 0))
              )
            )
          )}
        </P>
      </Div>
      <Div
        gridArea="status"
        display="flex"
        gap="0.25rem"
        alignItems={['flex-end', 'flex-end', 'center']}
        flexDirection="column"
      >
        <P
          px="0.75rem"
          py="0.25rem"
          fontSize="0.8rem"
          borderRadius="1rem"
          whiteSpace="nowrap"
          bg={statusStyle.bg}
          color={statusStyle.color}
        >
          {statusLabel}
        </P>
        <P
          fontSize="0.75rem"
          color="#FFFFFF80"
          textAlign={['right', 'right', 'center']}
        >
          {statusHint}
        </P>
      </Div>
      <Div
        gridArea="action"
        display="flex"
        justifyContent={['stretch', 'stretch', 'flex-end']}
      >
        <Button
          all="unset"
          py="0.75rem"
          px="1rem"
          color="#000000"
          fontWeight="500"
          textAlign="center"
          whiteSpace="nowrap"
          borderRadius="0.5rem"
          boxSizing="border-box"
          width={['100%', '100%', 'auto']}
          minWidth={['0', '0', '6.8rem']}
          disabled={loading || !canAct}
          bg={isNative ? '#99EFE4' : '#C484F6'}
          opacity={loading || !canAct ? 0.5 : 1}
          cursor={canAct ? 'pointer' : 'not-allowed'}
          onClick={(e) => {
            e.stopPropagation();
            onBurn();
          }}
        >
          {actionLabel}
        </Button>
      </Div>
    </Div>
  );
};

export default LSTNFTsCoinsRow;
