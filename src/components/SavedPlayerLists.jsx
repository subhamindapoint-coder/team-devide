import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react'
import { 
  getSavedPlayerLists, 
  savePlayerList, 
  loadPlayerList, 
  deletePlayerList 
} from '../utils/storage'
import './SavedPlayerLists.css'

const SavedPlayerLists = forwardRef(({ onLoadList }, ref) => {
  const [savedLists, setSavedLists] = useState({})
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [listName, setListName] = useState('')
  const [currentPlayers, setCurrentPlayers] = useState([])

  useEffect(() => {
    loadSavedLists()
  }, [])

  useImperativeHandle(ref, () => ({
    handleSaveList: (players) => {
      setCurrentPlayers(players)
      setShowSaveDialog(true)
    }
  }))

  const loadSavedLists = () => {
    const lists = getSavedPlayerLists()
    setSavedLists(lists)
  }

  const handleConfirmSave = () => {
    if (listName.trim()) {
      savePlayerList(listName.trim(), currentPlayers)
      setListName('')
      setShowSaveDialog(false)
      loadSavedLists()
    }
  }

  const handleLoadList = (name) => {
    const players = loadPlayerList(name)
    if (players) {
      onLoadList(players)
    }
  }

  const handleDeleteList = (name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      deletePlayerList(name)
      loadSavedLists()
    }
  }

  const listNames = Object.keys(savedLists)

  return (
    <div className="saved-lists-container">
      {listNames.length > 0 && (
        <div className="saved-lists-section">
          <h3>Saved Player Lists</h3>
          <div className="lists-grid">
            {listNames.map(name => {
              const list = savedLists[name]
              return (
                <div key={name} className="list-item">
                  <div className="list-info">
                    <span className="list-name">{name}</span>
                    <span className="list-count">{list.players.length} players</span>
                    {list.updatedAt && (
                      <span className="list-date">
                        Updated: {new Date(list.updatedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <div className="list-actions">
                    <button 
                      className="btn-load"
                      onClick={() => handleLoadList(name)}
                      title="Load this list"
                    >
                      Load
                    </button>
                    <button 
                      className="btn-delete"
                      onClick={() => handleDeleteList(name)}
                      title="Delete this list"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {showSaveDialog && (
        <div className="save-dialog-overlay" onClick={() => setShowSaveDialog(false)}>
          <div className="save-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>Save Player List</h3>
            <input
              type="text"
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              placeholder="Enter a name for this list..."
              className="list-name-input"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleConfirmSave()
                }
              }}
              autoFocus
            />
            <div className="dialog-actions">
              <button 
                className="btn btn-primary"
                onClick={handleConfirmSave}
                disabled={!listName.trim()}
              >
                Save
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowSaveDialog(false)
                  setListName('')
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
})

SavedPlayerLists.displayName = 'SavedPlayerLists'

export default SavedPlayerLists
export { SavedPlayerLists }

