-- Runs once when the data volume is created: adds the <name>_test database for automated tests.
SELECT format('CREATE DATABASE %I', current_database() || '_test') \gexec
