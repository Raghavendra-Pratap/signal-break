import type { MazeEnvironmentId } from '../environments'
import { useMazeGame } from '../useMazeGame'
import { BlockMaze } from './BlockMaze'
import { EnvironmentGround } from './EnvironmentGround'
import { GalleryMaze } from './GalleryMaze'
import { GardenMaze } from './GardenMaze'
import { HologramMaze } from './HologramMaze'
import { TempleMaze } from './TempleMaze'
import { HintMarkers } from './HintMarkers'
import { TileFlipEffects } from './TileFlipEffects'

function MazeGeometry({ environmentId }: { environmentId: MazeEnvironmentId }) {
  switch (environmentId) {
    case 'gallery':
      return <GalleryMaze />
    case 'garden':
      return <GardenMaze />
    case 'hologram':
      return <HologramMaze />
    case 'temple':
      return <TempleMaze />
    case 'blocks':
      return <BlockMaze />
    default:
      return <GalleryMaze />
  }
}

export function MazeEnvironment() {
  const { environmentId, lightMode, theme } = useMazeGame()
  const studioLight = lightMode && Boolean(theme.isDarkPalette)

  return (
    <group>
      {!studioLight && environmentId !== 'blocks' ? (
        <EnvironmentGround environmentId={environmentId} />
      ) : null}
      <MazeGeometry environmentId={environmentId} />
      <HintMarkers />
      <TileFlipEffects />
    </group>
  )
}
