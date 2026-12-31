import { relations } from "drizzle-orm";
import {
  bikeImages,
  bikeModels,
  bikeModelSources,
  bikeVariants,
  brands,
  cities,
  colours,
  dataSources,
  features,
  modelFeatures,
  specDefinitions,
  specValues,
  variantColours,
  variantPrices,
  variantSources,
  variantSpecValues,
} from "./schema";

export const brandsRelations = relations(brands, ({ many }) => ({
  bikeModels: many(bikeModels),
}));

export const bikeModelsRelations = relations(bikeModels, ({ one, many }) => ({
  brand: one(brands, {
    fields: [bikeModels.brandId],
    references: [brands.id],
  }),
  variants: many(bikeVariants),
  images: many(bikeImages),
  specValues: many(specValues),
  modelFeatures: many(modelFeatures),
  sources: many(bikeModelSources),
}));

export const bikeVariantsRelations = relations(
  bikeVariants,
  ({ one, many }) => ({
    bikeModel: one(bikeModels, {
      fields: [bikeVariants.bikeModelId],
      references: [bikeModels.id],
    }),
    variantColours: many(variantColours),
    images: many(bikeImages),
    specValues: many(variantSpecValues),
    prices: many(variantPrices),
    sources: many(variantSources),
  })
);

export const coloursRelations = relations(colours, ({ many }) => ({
  variantColours: many(variantColours),
  images: many(bikeImages),
}));

export const variantColoursRelations = relations(variantColours, ({ one }) => ({
  variant: one(bikeVariants, {
    fields: [variantColours.variantId],
    references: [bikeVariants.id],
  }),
  colour: one(colours, {
    fields: [variantColours.colourId],
    references: [colours.id],
  }),
}));

export const bikeImagesRelations = relations(bikeImages, ({ one }) => ({
  bikeModel: one(bikeModels, {
    fields: [bikeImages.bikeModelId],
    references: [bikeModels.id],
  }),
  variant: one(bikeVariants, {
    fields: [bikeImages.variantId],
    references: [bikeVariants.id],
  }),
  colour: one(colours, {
    fields: [bikeImages.colourId],
    references: [colours.id],
  }),
  variantColour: one(variantColours, {
    fields: [bikeImages.variantId, bikeImages.colourId],
    references: [variantColours.variantId, variantColours.colourId],
  }),
}));

export const specDefinitionsRelations = relations(
  specDefinitions,
  ({ many }) => ({
    specValues: many(specValues),
    variantSpecValues: many(variantSpecValues),
  })
);

export const specValuesRelations = relations(specValues, ({ one }) => ({
  bikeModel: one(bikeModels, {
    fields: [specValues.bikeModelId],
    references: [bikeModels.id],
  }),
  specDefinition: one(specDefinitions, {
    fields: [specValues.specDefinitionId],
    references: [specDefinitions.id],
  }),
}));

export const variantSpecValuesRelations = relations(
  variantSpecValues,
  ({ one }) => ({
    variant: one(bikeVariants, {
      fields: [variantSpecValues.variantId],
      references: [bikeVariants.id],
    }),
    specDefinition: one(specDefinitions, {
      fields: [variantSpecValues.specDefinitionId],
      references: [specDefinitions.id],
    }),
  })
);

export const citiesRelations = relations(cities, ({ many }) => ({
  variantPrices: many(variantPrices),
}));

export const variantPricesRelations = relations(variantPrices, ({ one }) => ({
  variant: one(bikeVariants, {
    fields: [variantPrices.variantId],
    references: [bikeVariants.id],
  }),
  city: one(cities, {
    fields: [variantPrices.cityId],
    references: [cities.id],
  }),
  dataSource: one(dataSources, {
    fields: [variantPrices.dataSourceId],
    references: [dataSources.id],
  }),
}));

export const featuresRelations = relations(features, ({ many }) => ({
  modelFeatures: many(modelFeatures),
}));

export const modelFeaturesRelations = relations(modelFeatures, ({ one }) => ({
  bikeModel: one(bikeModels, {
    fields: [modelFeatures.bikeModelId],
    references: [bikeModels.id],
  }),
  feature: one(features, {
    fields: [modelFeatures.featureId],
    references: [features.id],
  }),
}));

export const dataSourcesRelations = relations(dataSources, ({ many }) => ({
  bikeModelSources: many(bikeModelSources),
  variantSources: many(variantSources),
  variantPrices: many(variantPrices),
}));

export const bikeModelSourcesRelations = relations(
  bikeModelSources,
  ({ one }) => ({
    bikeModel: one(bikeModels, {
      fields: [bikeModelSources.bikeModelId],
      references: [bikeModels.id],
    }),
    dataSource: one(dataSources, {
      fields: [bikeModelSources.dataSourceId],
      references: [dataSources.id],
    }),
  })
);

export const variantSourcesRelations = relations(variantSources, ({ one }) => ({
  variant: one(bikeVariants, {
    fields: [variantSources.variantId],
    references: [bikeVariants.id],
  }),
  dataSource: one(dataSources, {
    fields: [variantSources.dataSourceId],
    references: [dataSources.id],
  }),
}));
