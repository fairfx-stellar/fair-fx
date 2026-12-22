import { Field } from '../anthing/components/field/field';
import { Icon } from '../view/icon.tsx';

interface DocsSearchProps {
  readonly query: string;
  readonly onSearch: (query: string) => void;
  /** Enter opens the first page that is found. */
  readonly onOpen: () => void;
}

/** Looks through the titles and the words of the documentation while it is typed. */
export function DocsSearch({ query, onSearch, onOpen }: DocsSearchProps) {
  return (
    <form
      role="search"
      className="m-0 [&_.anth-field]:gap-0! max-md:[&_.anth-field-box]:min-h-[48px]! max-md:[&_input]:text-lead! [&_.anth-field-box]:px-4! max-md:[&_.anth-field-box]:bg-surface-3! [&_svg]:fill-current"
      onSubmit={(event) => {
        event.preventDefault();
        onOpen();
      }}>
      <Field label="Search the docs" hideLabel type="search" placeholder="Search the docs" autoComplete="off" enterKeyHint="go" icon={<Icon name="search" />} value={query} onChange={(event) => onSearch(event.currentTarget.value)} />
    </form>
  );
}
