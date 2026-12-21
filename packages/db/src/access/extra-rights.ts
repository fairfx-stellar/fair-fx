import type { DatabaseSession } from '../database/index.ts';
import { TABLE_SCHEMA } from './access.constants.ts';

const ROLE_RIGHTS_SQL = `
  SELECT rolsuper, rolcreatedb, rolcreaterole, rolreplication, rolbypassrls,
         has_database_privilege(rolname, current_database(), 'CREATE') AS database_create,
         has_schema_privilege(rolname, $2, 'CREATE') AS schema_create,
         ARRAY(SELECT granted.rolname::text FROM pg_auth_members AS m JOIN pg_roles AS granted ON granted.oid = m.roleid
               WHERE m.member = pg_roles.oid ORDER BY granted.rolname) AS member_of
  FROM pg_roles WHERE rolname = $1`;

interface RoleRights {
  readonly rolsuper: boolean;
  readonly rolcreatedb: boolean;
  readonly rolcreaterole: boolean;
  readonly rolreplication: boolean;
  readonly rolbypassrls: boolean;
  readonly database_create: boolean;
  readonly schema_create: boolean;
  readonly member_of: readonly string[];
}

/**
 * What `role` may do beyond reading, each as a few words: none for a login that only reads. A role that is
 * a member of another has that role's rights too, so each membership counts.
 */
export async function extraRights(session: DatabaseSession, role: string): Promise<readonly string[]> {
  const result = await session.query<RoleRights>(ROLE_RIGHTS_SQL, [role, TABLE_SCHEMA]);
  const [rights] = result.rows;
  if (rights === undefined) {
    return ['no such role'];
  }

  const flags: readonly [boolean, string][] = [
    [rights.rolsuper, 'superuser'],
    [rights.rolcreatedb, 'creates databases'],
    [rights.rolcreaterole, 'creates roles'],
    [rights.rolreplication, 'replicates'],
    [rights.rolbypassrls, 'bypasses row security'],
    [rights.database_create, 'creates schemas'],
    [rights.schema_create, `creates in schema ${TABLE_SCHEMA}`],
  ];

  return [
    ...flags.filter(([held]) => held).map(([, right]) => right),
    ...rights.member_of.map((granted) => `member of ${granted}`),
  ];
}
