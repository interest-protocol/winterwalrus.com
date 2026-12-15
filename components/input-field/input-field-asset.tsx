import { Img, Span } from '@stylin.js/elements';
import { FC } from 'react';
import { FormProvider, useFormContext, useWatch } from 'react-hook-form';
import Skeleton from 'react-loading-skeleton';

import Motion from '@/components/motion';
import { ASSET_METADATA } from '@/constants';
import { useModal } from '@/hooks/use-modal';
import { nftTypeFromType } from '@/utils';

import { ChevronDownSVG } from '../svg';
import { InputFieldAssetProps } from './input-field.types';
import InputFieldModal from './input-field-modal';

const InputFieldAsset: FC<InputFieldAssetProps> = ({
  name,
  types,
  redirecting,
  oppositeName,
}) => {
  const form = useFormContext();
  const { setContent } = useModal();
  const assets = types.map((type) => ASSET_METADATA[type]).filter(Boolean);

  const { control } = form;

  const type = useWatch({ control, name: `${name}.type` });
  const oppositeType = useWatch({ control, name: `${oppositeName}.type` });

  const nftType = nftTypeFromType(type);

  const availableTypes = types.filter((item) => item !== oppositeType);

  const asset =
    assets.find((item) => item.type === type) ??
    assets.find((item) => item.type === nftType);

  if (!asset)
    return (
      <Motion
        gap="0.5rem"
        color="white"
        display="flex"
        fontSize="1rem"
        cursor="pointer"
        overflow="hidden"
        whileHover="hover"
        alignItems="center"
        justifyContent="center"
      >
        <Skeleton width="2rem" height="2rem" />
        <Skeleton width="4rem" />
      </Motion>
    );

  const openAssetModal = () =>
    setContent(
      <FormProvider {...form}>
        <InputFieldModal
          name={name}
          redirecting={redirecting}
          oppositeName={oppositeName}
          assetList={assets}
        />
      </FormProvider>,
      { title: 'Select Asset' }
    );

  return (
    <Motion
      gap="0.5rem"
      color="white"
      display="flex"
      fontSize="1rem"
      overflow="hidden"
      whileHover="hover"
      alignItems="center"
      justifyContent="center"
      cursor={availableTypes.length > 1 ? 'pointer' : 'default'}
      onClick={() => availableTypes.length > 1 && openAssetModal()}
    >
      <Span overflow="hidden" borderRadius="0.5rem" display="flex">
        <Img
          width="2rem"
          height="2rem"
          alt={asset.symbol}
          src={asset.iconUrl}
        />
      </Span>
      {asset.symbol}
      {availableTypes.length > 1 && (
        <ChevronDownSVG maxWidth="1rem" width="100%" />
      )}
    </Motion>
  );
};

export default InputFieldAsset;
