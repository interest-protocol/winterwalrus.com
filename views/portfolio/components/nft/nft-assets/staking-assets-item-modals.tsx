import { Button, P } from '@stylin.js/elements';
import { FC } from 'react';

import useEpochData from '@/hooks/use-epoch-data';
import { formatDuration } from '@/utils';

import { StakingAssetItemModalProps } from '../nft.types';

export const StakingAssetsItemModal: FC<StakingAssetItemModalProps> = ({
  mode,
  onClick,
}) => {
  const { data } = useEpochData();

  if (!['unstake', 'withdraw'].includes(mode)) return null;

  const nextEpoch = data ? formatDuration(data.msUntilNextEpoch) : null;
  const lastEpoch = data
    ? formatDuration(data.msUntilNextEpoch + data.epochDurationMs)
    : null;

  return (
    <>
      <P mx="0.5rem">
        {mode === 'withdraw'
          ? `To complete your withdrawal securely, you'll be redirected to our official platform. Click the button below to proceed and access your funds safely.`
          : `Unstaking starts a waiting period of 1 or 2 Walrus epochs${
              nextEpoch && lastEpoch
                ? ` (roughly ${nextEpoch} to ${lastEpoch} from now)`
                : ''
            }. Once it ends, come back to this page and press Withdraw to receive your WAL. Your stake keeps earning rewards until then.`}
      </P>
      <Button
        all="unset"
        py="1rem"
        px="1.5rem"
        mx="0.5rem"
        bg="#99EFE4"
        color="#0C0F1D"
        cursor="pointer"
        fontWeight="500"
        onClick={onClick}
        textAlign="center"
        position="relative"
        borderRadius="0.625rem"
        width="calc(100% - 3rem)"
      >
        {mode === 'withdraw' ? 'Withdraw' : 'Unstake'}
      </Button>
    </>
  );
};
