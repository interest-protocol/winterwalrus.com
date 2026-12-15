import { SUI_TYPE_ARG } from '@mysten/sui/utils';
import { Div, P } from '@stylin.js/elements';
import { FC } from 'react';
import unikey from 'unikey';

import { ASSET_METADATA, COIN_TYPES, LST_TYPES } from '@/constants';
import { useAllQuotes } from '@/hooks/use-all-quotes';
import { useAppState } from '@/hooks/use-app-state';
import { useSuiPrice } from '@/hooks/use-sui-price';
import { useWalPrice } from '@/hooks/use-wal-price';
import { TYPES } from '@/lib/blizzard';
import { FixedPointMath } from '@/lib/entities/fixed-point-math';

import PortfolioTabHeader from '../portfolio-tab-header';
import TokensRow from './tokens-row';
import TokensRowLoading from './tokens-row/tokens-row-loading';

const TYPES_SET = {
  LSTs: LST_TYPES,
  Coins: COIN_TYPES,
};

interface TokensTableProps {
  name: 'LSTs' | 'Coins';
}

const TokensTable: FC<TokensTableProps> = ({ name }) => {
  const types = TYPES_SET[name];
  const { balances, loadingCoins } = useAppState();
  const { data: quotes, isLoading: isGettingQuotes } = useAllQuotes();
  const { data: walPrice, isLoading: isGettingWalPrice } = useWalPrice();
  const { data: suiPrice, isLoading: isGettingSuiPrice } = useSuiPrice();

  const coinsPrice = {
    [TYPES.WAL]: walPrice,
    [SUI_TYPE_ARG]: suiPrice,
  };

  const tokens = types.flatMap((type) => {
    const metadata = ASSET_METADATA[type];
    if (!metadata || !balances[type]) return [];

    return [
      {
        ...metadata,
        balance: FixedPointMath.toNumber(balances[type], metadata.decimals),
        price: COIN_TYPES.includes(type)
          ? (coinsPrice[type] ?? 0)
          : (quotes?.[type] ?? 0) * (walPrice ?? 0),
        value: 0,
      },
    ];
  });

  const [, usdValue] = tokens.reduce(
    ([, usdValue], { price, balance }) => [
      balance,
      usdValue + (price ?? 0) * (balance ?? 0),
    ],
    [0, 0]
  );

  const isGettingPrices =
    isGettingQuotes || isGettingWalPrice || isGettingSuiPrice;

  const loading = isGettingQuotes || isGettingWalPrice || loadingCoins;

  return (
    <Div display="flex" flexDirection="column" gap="1rem">
      <PortfolioTabHeader usdValue={usdValue} loading={isGettingPrices} />
      <Div
        p="1rem"
        bg="#FFFFFF0D"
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
          display="grid"
          minWidth="30rem"
          color="#FFFFFF80"
          fontSize="0.875rem"
          gridTemplateColumns="2fr repeat(3, 1fr)"
        >
          <Div>
            <P fontFamily="JetBrains Mono" whiteSpace="nowrap" m={0}>
              Coins
            </P>
          </Div>
          <Div display="flex" justifyContent="center">
            <P fontFamily="JetBrains Mono" whiteSpace="nowrap" m={0}>
              Balance
            </P>
          </Div>
          <Div display="flex" justifyContent="center">
            <P fontFamily="JetBrains Mono" whiteSpace="nowrap" m={0}>
              Price
            </P>
          </Div>
          <Div display="flex" justifyContent="center">
            <P fontFamily="JetBrains Mono" whiteSpace="nowrap" m={0}>
              Value
            </P>
          </Div>
        </Div>
        <Div
          display="flex"
          flexDirection="column"
          gap="0.5rem"
          minWidth="30rem"
        >
          {loading ? (
            <TokensRowLoading />
          ) : !tokens.length ? (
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
            tokens.map((value) => <TokensRow key={unikey()} {...value} />)
          )}
        </Div>
      </Div>
    </Div>
  );
};

export default TokensTable;
