-- Evidence coverage of each verdict (blowhorn-ai/tells#120): high, medium or low, from assessCoverage in
-- src/report-verdict.js. Null on rows collected before this column existed, which the coverage counts leave out.
ALTER TABLE reports ADD COLUMN coverage TEXT;
