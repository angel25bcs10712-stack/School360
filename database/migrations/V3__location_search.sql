ALTER TABLE schools
    ADD COLUMN city VARCHAR(150),
    ADD COLUMN verification_status VARCHAR(20) NOT NULL DEFAULT 'UNKNOWN',
    ADD CONSTRAINT ck_schools_verification_status
        CHECK (verification_status IN ('VERIFIED', 'UNVERIFIED', 'UNKNOWN'));

UPDATE schools
   SET verification_status = 'UNVERIFIED'
 WHERE udise_code = '99999999999'
   AND name LIKE 'DEMO DATA%';

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX idx_districts_state_name_lower ON districts (lower(state_name));
CREATE INDEX idx_districts_name_lower ON districts (lower(name));
CREATE INDEX idx_districts_name_trgm ON districts USING GIN (name gin_trgm_ops);
CREATE INDEX idx_districts_state_name_trgm ON districts USING GIN (state_name gin_trgm_ops);
CREATE INDEX idx_schools_city_lower ON schools (lower(city));
CREATE INDEX idx_schools_city_trgm ON schools USING GIN (city gin_trgm_ops);
CREATE INDEX idx_schools_name_trgm ON schools USING GIN (name gin_trgm_ops);
