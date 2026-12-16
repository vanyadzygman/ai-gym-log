import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ReactNode } from 'react';
import styles from './SortableList.module.scss';

interface SortableListProps<Item extends { id: string }> {
  items: Item[];
  /** Name of the list for screen readers, e.g. "Дни программы". */
  label: string;
  /** Receives the ids in the new order. */
  onReorder: (ids: string[]) => void;
  /** `handle` must be placed into the row: only it starts dragging, so the page still scrolls. */
  renderItem: (item: Item, handle: ReactNode) => ReactNode;
  itemName: (item: Item) => string;
}

const verticalOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 });

function SortableRow({
  id,
  name,
  children,
}: {
  id: string;
  name: string;
  children: (handle: ReactNode) => ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      className={styles.handle}
      aria-label={`Переместить: ${name}`}
      {...attributes}
      {...listeners}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 9h14M5 15h14"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.25}
          strokeLinecap="round"
        />
      </svg>
    </button>
  );

  return (
    <li
      ref={setNodeRef}
      className={isDragging ? styles.dragging : undefined}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      {children(handle)}
    </li>
  );
}

/** A list that is reordered by dragging the handle with a finger or mouse, or with the keyboard. */
export function SortableList<Item extends { id: string }>(props: SortableListProps<Item>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = props.items.map(({ id }) => id);

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    props.onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[verticalOnly]}
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            'Чтобы переместить, нажмите пробел, выберите место стрелками и снова нажмите пробел.',
        },
        announcements: {
          onDragStart: () => 'Перемещение началось',
          onDragOver: ({ over }) =>
            over ? `Новое место: ${ids.indexOf(String(over.id)) + 1}` : '',
          onDragEnd: ({ over }) =>
            over ? `Перемещено на место ${ids.indexOf(String(over.id)) + 1}` : '',
          onDragCancel: () => 'Перемещение отменено',
        },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul aria-label={props.label}>
          {props.items.map((item) => (
            <SortableRow key={item.id} id={item.id} name={props.itemName(item)}>
              {(handle) => props.renderItem(item, handle)}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
