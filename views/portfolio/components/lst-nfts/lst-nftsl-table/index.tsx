import { Div, P } from '@stylin.js/elements';
import { values } from 'ramda';
import { FC, useEffect, useState } from 'react';

import { useStakingObjects } from '@/hooks/use-staking-objects';
import { TYPES } from '@/lib/blizzard';
import { FixedPointMath } from '@/lib/entities/fixed-point-math';
import { ZERO_BIG_NUMBER } from '@/utils';

import PortfolioTabHeader from '../../portfolio-tab-header';
import LSTNFTsRow from '../lst-nftsl-row';
import {
  LST_NFTS_GRID_COLUMNS,
  LST_NFTS_TABLE_MIN_WIDTH,
} from '../lst-nftsl-row/lst-nftsl.constants';
import LSTNFTsCoinsRowLoading from '../lst-nftsl-row/lst-nftsl-row-loading';

const LSTNFTsTable: FC<{ native?: boolean }> = ({ native }) => {
  const {
    stakingObjectIds: objectsIds,
    principalByType: principalsByType,
    isLoading,
    mutate,
  } = useStakingObjects(native ? TYPES.STAKED_WAL : TYPES.BLIZZARD_STAKE_NFT);
  const [stakingObjectIds, update] = useState<readonly string[]>();

  useEffect(() => {
    mutate();
  }, []);

  const loadingObjects = isLoading;

  useEffect(() => {
    if (stakingObjectIds || !objectsIds) return;
    update(objectsIds);
  }, [objectsIds, stakingObjectIds]);

  return (
    <Div display="flex" flexDirection="column" gap="1rem">
      <PortfolioTabHeader
        walValue={FixedPointMath.toNumber(
          values(principalsByType ?? {}).reduce(
            (acc, principal) => acc.plus(principal),
            ZERO_BIG_NUMBER
          ),
          9
        )}
        loading={loadingObjects}
      />
      <Div
        bg="#FFFFFF0D"
        p={['0.5rem', '0.5rem', '1rem']}
        display="flex"
        overflowX="auto"
        border="1px solid"
        borderRadius="1rem"
        alignItems="stretch"
        flexDirection="column"
        gap={['0.5rem', '1rem']}
        borderColor="#FFFFFF1A"
      >
        <Div
          px="1rem"
          columnGap="0.75rem"
          color="#FFFFFF80"
          fontSize="0.875rem"
          display={['none', 'none', 'grid']}
          minWidth={LST_NFTS_TABLE_MIN_WIDTH}
          gridTemplateColumns={LST_NFTS_GRID_COLUMNS}
        >
          {[
            native ? 'StakedWAL' : 'LST NFT',
            'Total Staked',
            'To Withdraw',
            'Status',
            'Action',
          ].map((label, index) => (
            <Div
              key={label}
              display="flex"
              justifyContent={
                index === 0 ? 'flex-start' : index === 4 ? 'flex-end' : 'center'
              }
            >
              <P fontFamily="JetBrains Mono" whiteSpace="nowrap" m={0}>
                {label}
              </P>
            </Div>
          ))}
        </Div>
        <Div
          display="flex"
          flexDirection="column"
          gap="0.5rem"
          minWidth={LST_NFTS_TABLE_MIN_WIDTH}
        >
          {loadingObjects ? (
            <LSTNFTsCoinsRowLoading />
          ) : !stakingObjectIds?.length ? (
            <Div
              py="2rem"
              width="100%"
              display="flex"
              justifyContent="center"
              alignItems="center"
            >
              <P color="#FFFFFF80" fontSize="1rem">
                No coins.
              </P>
            </Div>
          ) : (
            stakingObjectIds.map((stakingObjectId) => (
              <LSTNFTsRow key={stakingObjectId} id={stakingObjectId} />
            ))
          )}
        </Div>
      </Div>
    </Div>
  );
};

export default LSTNFTsTable;
